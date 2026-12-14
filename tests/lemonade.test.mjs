import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { parse } from 'valibot';
import { projects } from '../src/data/projects.ts';
import { posts } from '../src/data/posts.ts';
import { resumeSchema } from '../src/schemas/resume-schema.ts';
import { createContentConfig } from '../src/config/create-content-config.ts';
import { createLemonadeModelTemplate } from '../src/cms/lemonade/content-types.ts';
import { createLemonadeSeed, restoreLemonadeSeed } from '../src/cms/lemonade/seed.ts';
import { createLemonadeEntryFile } from '../src/cms/lemonade/entry-file.ts';

const document = JSON.parse(await readFile('src/content/resume.json', 'utf8'));
const source = (resume = document) => { const validated = parse(resumeSchema, resume); return { projects, posts, resume: validated, config: createContentConfig(validated) }; };
const json = async path => JSON.parse(await readFile(`cms/lemonade/${path}`, 'utf8'));

test('Lemonade native model template is dependency-closed and uses bounded native fields', async () => {
    const template = createLemonadeModelTemplate(source());
    assert.equal(template.format, 'lemonade-model-template');
    assert.equal(template.version, 1);
    assert.deepEqual(Object.keys(template).sort(), ['description', 'format', 'models', 'name', 'version']);
    assert.ok(Buffer.byteLength(JSON.stringify(template)) <= 262144);
    const keys = new Set(template.models.map(model => model.key));
    assert.equal(keys.size, template.models.length);
    function check(model, embedded = false) {
        assert.match(model.key, /^[a-z][a-z0-9_]{0,47}$/);
        assert.ok(model.fields.length >= 1 && model.fields.length <= 24);
        assert.equal(new Set(model.fields.map(field => field.key)).size, model.fields.length);
        for (const field of model.fields) {
            assert.equal(typeof field.required, 'boolean');
            assert.match(field.key, /^[a-z][a-z0-9_]{0,47}$/);
            if (field.target) assert.ok(keys.has(field.target));
            if (field.type === 'choices') {
                assert.ok(field.options.length >= 1 && field.options.length <= 100);
                assert.equal(new Set(field.options).size, field.options.length);
            }
            if (embedded) assert.ok(!('unique' in field));
            field.components?.forEach(component => check(component, true));
        }
    }
    template.models.forEach(model => check(model));
    assert.deepEqual(await json('model-template.json'), template);
    for (const model of template.models) assert.deepEqual(await json(`content-types/${model.key}.json`), model);
});

test('Lemonade seeds round-trip every source fact, HTML body, path, ID and order', async () => {
    const input = source();
    const seed = createLemonadeSeed(input);
    assert.deepEqual(restoreLemonadeSeed(seed), input);
    assert.deepEqual(await json('seed-content.json'), seed);
    assert.deepEqual(createLemonadeSeed(input), seed, 'Component UUIDs must be deterministic');
    const manifest = await json('manifest.json');
    assert.equal(manifest.entry_count, seed.entries.length);
    for (const model of manifest.models) {
        const expected = seed.entries.filter(entry => entry.content_type === model.key);
        assert.deepEqual(await json(model.content), expected);
        assert.equal(model.entry_count, expected.length);
    }
});

test('native flat draft files contain only project/article field values', async () => {
    const seed = createLemonadeSeed(source());
    for (const type of ['project', 'article']) {
        const drafts = await json(`draft-import/${type}.json`);
        assert.deepEqual(drafts, seed.entries.filter(entry => entry.content_type === type).map(entry => entry.fields));
        assert.ok(drafts.length <= 100 && Buffer.byteLength(JSON.stringify(drafts)) < 2 * 1024 * 1024);
        for (const row of drafts) {
            assert.ok(!('seed_key' in row) && !('fields' in row));
            assert.ok(Object.values(row).every(value => value === null || ['string', 'number', 'boolean'].includes(typeof value) || (Array.isArray(value) && value.every(item => typeof item === 'string'))));
        }
    }
});

test('native entry file imports the entire publication using model-aware file-local references', async () => {
    const input = source();
    const seed = createLemonadeSeed(input);
    const file = createLemonadeEntryFile(seed);
    const models = new Map(createLemonadeModelTemplate(input).models.map(model => [model.key, model]));
    assert.deepEqual(Object.keys(file).sort(), ['entries', 'format', 'version']);
    assert.equal(file.format, 'lemonade-entries');
    assert.equal(file.version, 1);
    assert.deepEqual(await json('entries.json'), file);
    assert.deepEqual(createLemonadeEntryFile(seed), file);
    assert.equal((await json('manifest.json')).entry_file, 'entries.json');
    assert.ok(Buffer.byteLength(JSON.stringify(file, null, 2) + '\n') <= 2 * 1024 * 1024);
    const identities = new Set(Object.entries(file.entries).flatMap(([type, rows]) => rows.map(row => `${type}:${row.id}`)));
    assert.equal(identities.size, seed.entries.length);
    assert.ok(identities.size <= 100);
    const restoreFields = (values, model) => Object.fromEntries(Object.entries(values).map(([key, value]) => {
        const field = model.fields.find(item => item.key === key);
        assert.ok(field, `${model.key}.${key} must exist in the target model`);
        const reference = id => {
            assert.equal(typeof id, 'string');
            assert.ok(id.startsWith(`${field.target}:`) && identities.has(id), `${key} must link to a matching entry in this file`);
            return { $ref: id };
        };
        const component = block => {
            assert.match(block.id, /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/);
            const definition = field.components.find(item => item.key === block.type);
            assert.ok(definition);
            return { ...block, fields: restoreFields(block.fields, definition) };
        };
        if (value !== null) {
            if (field.type === 'reference') value = reference(value);
            if (field.type === 'references') value = value.map(reference);
            if (field.type === 'component') value = component(value);
            if (field.type === 'components') value = value.map(component);
        }
        return [key, value];
    }));
    const entries = Object.entries(file.entries).flatMap(([type, rows]) => {
        const model = models.get(type);
        assert.ok(model);
        if (model.singleton) assert.equal(rows.length, 1);
        return rows.map(row => {
            assert.deepEqual(Object.keys(row).sort(), ['fields', 'id']);
            assert.ok(row.id.length <= 64 && /^[a-z0-9]+(?:[-_][a-z0-9]+)*$/.test(row.id));
            return { content_type: type, seed_key: `${type}:${row.id}`, fields: restoreFields(row.fields, model) };
        });
    });
    assert.deepEqual(restoreLemonadeSeed({ ...seed, entries }), input, 'Native import must retain every resume fact, article body, asset path and reference order');
    assert.deepEqual(file.entries.project.slice(0, 2).map(row => row.fields.name), ['Booqself', 'Lemonade CMS']);
});

test('native entry export rejects broken links, invalid identities and oversized batches', () => {
    const seed = createLemonadeSeed(source());
    const missing = structuredClone(seed);
    missing.entries = missing.entries.filter(entry => entry.content_type !== 'profile');
    assert.throws(() => createLemonadeEntryFile(missing), /Missing or invalid file-local reference/);
    const duplicate = structuredClone(seed); duplicate.entries.push(duplicate.entries[0]);
    assert.throws(() => createLemonadeEntryFile(duplicate), /Duplicate file-local identity/);
    const invalid = structuredClone(seed); invalid.entries[0].seed_key = 'profile:Not A Local ID';
    assert.throws(() => createLemonadeEntryFile(invalid), /Invalid file-local identity/);
    assert.throws(() => createLemonadeEntryFile({ ...seed, entries: [] }), /1–100 entries/);
    assert.throws(() => createLemonadeEntryFile({ ...seed, entries: Array(101).fill(seed.entries[0]) }), /1–100 entries/);
    const oversized = structuredClone(seed); oversized.entries[0].fields.summary = 'a'.repeat(2 * 1024 * 1024);
    assert.throws(() => createLemonadeEntryFile(oversized), /cannot exceed 2 MiB/);
});

test('Lemonade export follows changed role counts, achievement counts and current employment', () => {
    const changed = structuredClone(document);
    const current = structuredClone(changed.experience[0]);
    current.id = 'fixture-current-role'; current.endDate = null;
    current.highlights = current.highlights.slice(0, 1).map(item => ({ ...item, id: 'fixture-achievement', featured: false }));
    changed.experience = [current, ...changed.experience.slice(1, -1)];
    const input = source(changed);
    const seed = createLemonadeSeed(input);
    assert.deepEqual(restoreLemonadeSeed(seed), input);
    const currentSeed = seed.entries.find(entry => entry.seed_key === `experience:${current.id}`);
    assert.equal(currentSeed.fields.end_date, null);
    assert.equal(currentSeed.fields.highlights.length, current.highlights.length);
    assert.equal(currentSeed.fields.highlights[0].fields.featured, false);
});

test('broken references, duplicate identities and invalid domain fields fail restoration', () => {
    const make = () => structuredClone(createLemonadeSeed(source()));
    const missing = make(); missing.entries = missing.entries.filter(entry => entry.content_type !== 'profile');
    assert.throws(() => restoreLemonadeSeed(missing), /Missing or wrong profile reference/);
    const wrong = make(); wrong.entries.find(entry => entry.content_type === 'resume').fields.profile = { $ref: wrong.entries.find(entry => entry.content_type === 'project').seed_key };
    assert.throws(() => restoreLemonadeSeed(wrong), /Missing or wrong profile reference/);
    const duplicate = make(); duplicate.entries.push(duplicate.entries[0]);
    assert.throws(() => restoreLemonadeSeed(duplicate), /Duplicate migration seed identity/);
    const invalid = make(); invalid.entries.find(entry => entry.content_type === 'article').fields.slug = '../bad';
    assert.throws(() => restoreLemonadeSeed(invalid));
});
