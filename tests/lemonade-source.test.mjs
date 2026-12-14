import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { createCMSClient } from '@lemonadecms/client';
import { projects } from '../src/data/projects.ts';
import { posts } from '../src/data/posts.ts';
import { createContentConfig } from '../src/config/create-content-config.ts';
import { createLemonadeSeed } from '../src/cms/lemonade/seed.ts';
import { createLemonadeSource, lemonadeModelKeys, sanitizeLemonadeArticleHtml } from '../src/infrastructure/content/lemonade-source.ts';

const resume = JSON.parse(await readFile('src/content/resume.json', 'utf8'));
const source = { projects, posts, resume, config: createContentConfig(resume) };
function fixture() {
    const seed = createLemonadeSeed(source);
    const identities = new Map(seed.entries.map((entry, index) => [entry.seed_key, `10000000-0000-4000-8000-${(index + 1).toString(16).padStart(12, '0')}`]));
    function delivery(value) {
        if (Array.isArray(value)) return value.map(delivery);
        if (value && typeof value === 'object') {
            if ('$ref' in value) return { id: identities.get(value.$ref) };
            return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, delivery(item)]));
        }
        return value;
    }
    const collections = Object.fromEntries(lemonadeModelKeys.map(key => [key, []]));
    for (const entry of seed.entries) collections[entry.content_type].push({
        id: identities.get(entry.seed_key), contentType: { key: entry.content_type },
        fields: delivery(entry.fields), publishedAt: '2026-12-09T15:00:00Z',
    });
    const calls = [];
    const client = { content(model) { return { async *entries(options) { calls.push({ model, options }); yield* collections[model]; } }; } };
    return { client, collections, calls, root: collections.site_settings[0] };
}

test('published Lemonade delivery preserves source facts and reference ordering while excluding unrelated entries', async () => {
    const { client, collections, root, calls } = fixture();
    collections.project.reverse();
    collections.project.push({ ...structuredClone(collections.project[0]), id: '20000000-0000-4000-8000-000000000001', fields: { unexpected: 'Unreferenced fields do not become portfolio content' } });
    root.fields.projects[0] = { ...root.fields.projects[0], fields: { name: 'Ignored expanded fields' }, content_type: { key: 'untrusted' } };
    const load = createLemonadeSource(client, { locale: 'en' });
    assert.deepEqual(await load(), source);
    assert.deepEqual(calls.map(call => call.model).sort(), [...lemonadeModelKeys].sort());
    assert.ok(calls.every(call => call.options.limit === 100 && call.options.maxPages === 10 && call.options.locale === 'en'));
    assert.equal(root.fields.projects[0].fields.name, 'Ignored expanded fields', 'Input delivery objects are not mutated');
    const first = await load(); first.projects[0].name = 'Mutated result';
    assert.equal((await load()).projects[0].name, projects[0].name);
});

test('the installed SDK published transport decodes real REST envelopes into the portfolio adapter', async () => {
    const { collections } = fixture();
    const projectId = '40000000-0000-4000-8000-000000000001';
    const publicKey = `pk_${'a'.repeat(43)}`;
    const calls = [];
    const client = createCMSClient({
        projectId, publicKey, timeoutMs: 1000,
        async fetch(request, options) {
            const url = new URL(String(request));
            const model = url.pathname.split('/').at(-1);
            assert.equal(url.origin, 'https://api.lemonadecms.com');
            assert.equal(url.pathname, `/api/v1/projects/${projectId}/content/${model}`);
            assert.ok(lemonadeModelKeys.includes(model));
            assert.equal(url.searchParams.get('locale'), 'en');
            assert.equal(url.searchParams.get('limit'), '100');
            assert.equal(new Headers(options.headers).get('authorization'), `Bearer ${publicKey}`);
            assert.equal(new Headers(options.headers).get('accept'), 'application/json');
            calls.push(model);
            return Response.json({
                data: collections[model].map(({ id, fields, publishedAt }) => ({
                    id, fields, published_at: publishedAt, project_id: projectId, locale: 'en',
                    content_type: {
                        id: `50000000-0000-4000-8000-${(lemonadeModelKeys.indexOf(model) + 1).toString(16).padStart(12, '0')}`,
                        key: model, name: model,
                    },
                    environment: { id: '60000000-0000-4000-8000-000000000001', key: 'production' },
                })),
                meta: { limit: 100, next_cursor: null, has_next_page: false },
            });
        },
    });
    assert.deepEqual(await createLemonadeSource(client, { locale: 'en' })(), source);
    assert.deepEqual(calls.sort(), [...lemonadeModelKeys].sort());
});

test('root references select project/article order and support genuinely empty collections', async () => {
    const { client, root } = fixture();
    root.fields.projects.reverse(); root.fields.articles.reverse();
    const reordered = await createLemonadeSource(client)();
    assert.deepEqual(reordered.projects.map(project => project.id), projects.map(project => project.id).reverse());
    assert.deepEqual(reordered.posts.map(post => post.id), posts.map(post => post.id).reverse());
    root.fields.projects = []; root.fields.articles = [];
    const empty = await createLemonadeSource(client)();
    assert.deepEqual(empty.projects, []); assert.deepEqual(empty.posts, []);
});

test('delivery rejects missing or wrong model references, duplicate UUIDs and unpublishable payloads', async () => {
    const cases = [
        [f => f.collections.profile.splice(0), /Missing, unpublished or wrong-type.*profile/],
        [f => { f.collections.resume[0].fields.profile = { id: f.collections.project[0].id }; }, /wrong-type.*profile/],
        [f => f.collections.project.push(structuredClone(f.collections.project[0])), /Duplicate Lemonade entry UUID/],
        [f => { f.collections.project[0].contentType.key = 'article'; }, /Wrong Lemonade project collection type/],
        [f => { f.collections.article[0].publishedAt = null; }, /Unpublished Lemonade article/],
        [f => f.root.fields.projects.push(f.root.fields.projects[0]), /Duplicate Lemonade project reference/],
        [f => { f.collections.project[0].fields.url = 'javascript:alert(1)'; }, /local path or HTTPS/],
        [f => { f.collections.article[1].fields.slug = f.collections.article[0].fields.slug; }, /Duplicate Lemonade article identity/],
        [f => { f.collections.page[1].fields.page_key = f.collections.page[0].fields.page_key; }, /Duplicate Lemonade page key/],
    ];
    for (const [change, expected] of cases) {
        const f = fixture(); change(f);
        await assert.rejects(createLemonadeSource(f.client)(), expected);
    }
});

test('one published site root is required unless an explicit root UUID chooses it', async () => {
    const { client, root, collections } = fixture();
    const extra = { ...structuredClone(root), id: '20000000-0000-4000-8000-000000000002' };
    collections.site_settings.push(extra);
    await assert.rejects(createLemonadeSource(client)(), /exactly one published/);
    assert.deepEqual(await createLemonadeSource(client, { rootEntryId: root.id })(), source);
    await assert.rejects(createLemonadeSource(client, { rootEntryId: '20000000-0000-4000-8000-000000000003' })(), /not published/);
    assert.throws(() => createLemonadeSource(client, { rootEntryId: 'site_settings:main' }), /must be a UUID/);
    assert.throws(() => createLemonadeSource(client, { locale: '' }), /non-empty/);
});

test('article sanitization preserves editorial HTML and removes executable markup and unsafe URLs', async () => {
    const safe = '<h2>A title</h2><p>Useful <strong>text</strong> and <code>code</code>.</p><table><tbody><tr><td colspan="2">Value</td></tr></tbody></table>';
    assert.equal(sanitizeLemonadeArticleHtml(safe), safe);
    const { client, collections } = fixture();
    collections.article[0].fields.content_html = `${safe}<script>alert(1)</script><style>body{display:none}</style><iframe src="https://evil.test">unsafe</iframe><img src="https://example.com/photo.webp" onerror="alert(1)"><a href="javascript:alert(1)" onclick="alert(1)">unsafe link</a><a href="//evil.test">relative protocol</a><a href="https://example.com" target="_blank">safe link</a>`;
    const html = (await createLemonadeSource(client)()).posts[0].content;
    assert.ok(html.includes(safe));
    assert.doesNotMatch(html, /<script|<style|<iframe|onerror|onclick|javascript:|\/\/evil\.test/);
    assert.ok(html.includes('rel="noopener noreferrer"'));
    assert.ok(html.includes('src="https://example.com/photo.webp"'));
});

test('historical optional null fields are normalized without inventing content', async () => {
    const { client, collections } = fixture();
    collections.project[1].fields.demo_path = null;
    collections.article[0].fields.image_path = null;
    collections.profile[0].fields.links = null;
    const result = await createLemonadeSource(client)();
    assert.ok(!('demo' in result.projects[1])); assert.ok(!('image' in result.posts[0]));
    assert.deepEqual(result.resume.profile.links, []);
});

test('pagination/request errors propagate and traversal stays bounded even with a broken transport', async () => {
    const failure = new Error('Delivery unavailable');
    const failed = { content() { return { async *entries() { throw failure; } }; } };
    await assert.rejects(createLemonadeSource(failed)(), error => error === failure);
    const { client, collections, calls } = fixture();
    await createLemonadeSource(client)();
    assert.ok(calls.every(call => !('locale' in call.options)));
    const entry = collections.project[0];
    const oversized = { content(model) { return { async *entries() {
        if (model !== 'project') { yield* collections[model]; return; }
        for (let i = 0; i < 1001; i++) yield { ...entry, id: `30000000-0000-4000-8000-${i.toString(16).padStart(12, '0')}` };
    } }; } };
    await assert.rejects(createLemonadeSource(oversized)(), /publication budget/);
});
