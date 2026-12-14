import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { createContentConfig } from '../src/config/create-content-config.ts';
import {
    ContentConfigurationError,
    contentSettingsFromEnvironment,
    createCachedRepositories,
    createContentRepositories,
    resolveContentSettings,
} from '../src/infrastructure/content/content-service.ts';

const originalResume = JSON.parse(await readFile('src/content/resume.json', 'utf8'));
const workspaceId = '10000000-0000-4000-8000-000000000001';
const entryId = '20000000-0000-4000-8000-000000000001';
const deliveryKey = `pk_${'a'.repeat(43)}`;
function publication(label = 'CMS publication') {
    const resume = structuredClone(originalResume);
    return {
        projects: [{ id: 'cms-project', name: label, description: 'Published project description', image: '/img/example.webp', url: 'https://example.com', tags: ['TypeScript'] }],
        posts: [{ id: 'cms-article', title: 'Published article', slug: 'published-article', date: '2026-12-09', excerpt: 'Published excerpt', content: '<p>Published article body</p>', tags: ['Content'] }],
        resume,
        config: createContentConfig(resume),
    };
}
function deferred() {
    let resolve, reject;
    const promise = new Promise((accept, fail) => { resolve = accept; reject = fail; });
    return { promise, resolve, reject };
}

test('content settings default to local data and map explicit environment values', () => {
    assert.deepEqual(resolveContentSettings({}), { provider: 'local', projectId: '', publicKey: '', locale: '', rootEntryId: '', cacheTtlSeconds: 60 });
    assert.deepEqual(contentSettingsFromEnvironment({
        NUXT_CONTENT_PROVIDER: ' lemonade ', NUXT_LEMONADE_PROJECT_ID: ` ${workspaceId} `,
        NUXT_LEMONADE_PUBLIC_KEY: ` ${deliveryKey} `, NUXT_LEMONADE_LOCALE: ' en ',
        NUXT_LEMONADE_ROOT_ENTRY_ID: ` ${entryId} `, NUXT_LEMONADE_CACHE_TTL_SECONDS: '120',
    }), { provider: 'lemonade', projectId: workspaceId, publicKey: deliveryKey, locale: 'en', rootEntryId: entryId, cacheTtlSeconds: 120 });
    for (const ttl of [0, '0', 3600, '3600']) assert.equal(resolveContentSettings({ cacheTtlSeconds: ttl }).cacheTtlSeconds, Number(ttl));
    for (const ttl of [undefined, null, '']) assert.equal(resolveContentSettings({ cacheTtlSeconds: ttl }).cacheTtlSeconds, 60);
});

test('invalid provider, missing credentials, malformed UUIDs and invalid TTL fail without reflecting values', () => {
    const marker = 'configuration-value-must-not-be-printed';
    const cases = [
        [{ provider: marker }, /NUXT_CONTENT_PROVIDER/],
        [{ provider: 'lemonade' }, /NUXT_LEMONADE_PROJECT_ID.*NUXT_LEMONADE_PUBLIC_KEY/],
        [{ provider: 'lemonade', projectId: workspaceId, publicKey: '' }, /NUXT_LEMONADE_PUBLIC_KEY/],
        [{ provider: 'lemonade', projectId: '', publicKey: marker }, /NUXT_LEMONADE_PROJECT_ID/],
        [{ provider: 'lemonade', projectId: marker, publicKey: deliveryKey }, /workspace UUID/],
        [{ provider: 'lemonade', projectId: workspaceId, publicKey: deliveryKey, rootEntryId: marker }, /entry UUID/],
        ...[-1, 3601, 1.25, NaN, Infinity, 'abc', marker, true, false, [], {}].map(ttl => [{ cacheTtlSeconds: ttl }, /NUXT_LEMONADE_CACHE_TTL_SECONDS/]),
    ];
    for (const [input, pattern] of cases) {
        assert.throws(() => resolveContentSettings(input), error => {
            assert.ok(error instanceof ContentConfigurationError);
            assert.match(error.message, pattern);
            assert.ok(!error.message.includes(marker));
            assert.ok(!error.message.includes(deliveryKey));
            return true;
        });
    }
});

test('concurrent site and content reads share one load, then return detached publications', async () => {
    const pending = deferred(); let loads = 0;
    const snapshot = publication();
    const repositories = createCachedRepositories(() => { loads++; return pending.promise; }, 100, () => 0);
    const requests = [
        repositories.site.getSite(), repositories.profile.getProfile(), repositories.projects.listProjects(),
        repositories.articles.listArticles(), repositories.articles.findArticle('published-article'),
        repositories.resume.getResume(), repositories.resume.listRecentRoles(1),
    ];
    assert.equal(loads, 1);
    pending.resolve(snapshot);
    const [site, profile, projects, articles, article, resume, roles] = await Promise.all(requests);
    assert.equal(projects[0].name, 'CMS publication');
    assert.equal(site.profile.name, originalResume.profile.name);
    assert.equal(profile.email, originalResume.profile.email);
    assert.equal(roles.length, 1);
    assert.ok(!('content' in articles[0]));
    site.navItems.length = 0; site.profile.name = 'Caller changed site';
    projects[0].tags.push('Caller changed tags'); article.content = '<p>Caller changed article</p>';
    resume.experience[0].highlights.length = 0; profile.name = 'Caller changed profile';
    snapshot.projects[0].name = 'Source changed after ingestion';
    assert.equal((await repositories.projects.listProjects())[0].name, 'CMS publication');
    assert.deepEqual((await repositories.projects.listProjects())[0].tags, ['TypeScript']);
    assert.ok((await repositories.site.getSite()).navItems.length > 0);
    assert.equal((await repositories.profile.getProfile()).name, originalResume.profile.name);
    assert.equal((await repositories.articles.findArticle('published-article')).content, '<p>Published article body</p>');
    assert.deepEqual(await repositories.resume.getResume(), originalResume);
    assert.equal(loads, 1);
});

test('cache TTL starts at successful load completion and expiry coalesces a new publication', async () => {
    let clock = 10, loads = 0;
    const first = deferred(), second = deferred();
    const repositories = createCachedRepositories(() => { loads++; return loads === 1 ? first.promise : second.promise; }, 100, () => clock);
    const firstRead = repositories.projects.listProjects();
    clock = 500; first.resolve(publication('First publication')); await firstRead;
    clock = 599;
    assert.equal((await repositories.projects.listProjects())[0].name, 'First publication');
    assert.equal(loads, 1);
    clock = 600;
    const refresh = [repositories.projects.listProjects(), repositories.site.getSite(), repositories.resume.getResume()];
    assert.equal(loads, 2);
    second.resolve(publication('Second publication'));
    const [projects] = await Promise.all(refresh);
    assert.equal(projects[0].name, 'Second publication');
    assert.equal(loads, 2);
});

test('failed refreshes reject every waiting read, do not serve stale/local content, and release for retry', async () => {
    let clock = 0, loads = 0;
    const failedRefresh = deferred();
    const failure = new Error('CMS publication could not be read');
    const repositories = createCachedRepositories(() => {
        loads++;
        return loads === 1 ? Promise.resolve(publication('First remote publication')) : loads === 2 ? failedRefresh.promise : Promise.resolve(publication('Recovered remote publication'));
    }, 100, () => clock);
    await repositories.projects.listProjects();
    clock = 100;
    const requests = [repositories.projects.listProjects(), repositories.profile.getProfile(), repositories.site.getSite()];
    assert.equal(loads, 2);
    failedRefresh.reject(failure);
    const results = await Promise.allSettled(requests);
    assert.ok(results.every(result => result.status === 'rejected' && result.reason === failure));
    assert.equal((await repositories.projects.listProjects())[0].name, 'Recovered remote publication');
    assert.equal(loads, 3);
});

test('initial failures and invalid snapshots release pending state; zero TTL refreshes on each completed batch', async () => {
    let loads = 0;
    const failure = new Error('Initial CMS failure');
    const invalid = publication(); invalid.projects[0].url = 'javascript:alert(1)';
    const repositories = createCachedRepositories(async () => {
        loads++;
        if (loads === 1) throw failure;
        return loads === 2 ? invalid : publication();
    }, 0, () => 0);
    const first = await Promise.allSettled([repositories.projects.listProjects(), repositories.resume.getResume()]);
    assert.ok(first.every(result => result.status === 'rejected' && result.reason === failure));
    assert.equal(loads, 1);
    await assert.rejects(repositories.projects.listProjects(), /local path or HTTPS/);
    assert.equal(loads, 2);
    await Promise.all([repositories.projects.listProjects(), repositories.articles.listArticles()]);
    assert.equal(loads, 3);
    await repositories.projects.listProjects();
    assert.equal(loads, 4);
});

test('local mode neither constructs an SDK client nor performs network requests', async t => {
    const fetch = globalThis.fetch; let requests = 0;
    globalThis.fetch = async () => { requests++; throw new Error('Unexpected network request'); };
    t.after(() => { globalThis.fetch = fetch; });
    const settings = resolveContentSettings({ provider: 'local', projectId: 'not-a-workspace', publicKey: 'not-a-delivery-key' });
    const repositories = createContentRepositories(settings);
    const [site, profile, projects, articles, resume] = await Promise.all([
        repositories.site.getSite(), repositories.profile.getProfile(), repositories.projects.listProjects(),
        repositories.articles.listArticles(), repositories.resume.getResume(),
    ]);
    assert.equal(profile.name, originalResume.profile.name);
    assert.equal(site.profile.name, originalResume.profile.name);
    assert.equal(resume.experience.length, originalResume.experience.length);
    assert.ok(projects.some(project => project.name === 'Booqself'));
    assert.ok(articles.every(article => !('content' in article)));
    assert.equal(requests, 0);
    assert.throws(() => createContentRepositories(resolveContentSettings({ provider: 'lemonade', projectId: workspaceId, publicKey: `sk_${'a'.repeat(43)}` })), /valid publicKey/);
    assert.equal(requests, 0);
});

test('cms:check reports missing configuration without printing a supplied credential', async t => {
    const cwd = await mkdtemp(path.join(tmpdir(), 'resume25-cms-check-'));
    t.after(() => rm(cwd, { recursive: true, force: true }));
    const marker = 'test-credential-must-never-appear';
    const script = fileURLToPath(new URL('../scripts/check-content.mjs', import.meta.url));
    const child = spawnSync(process.execPath, [script], {
        cwd, encoding: 'utf8', timeout: 10_000,
        env: { ...process.env, NUXT_CONTENT_PROVIDER: 'lemonade', NUXT_LEMONADE_PROJECT_ID: '', NUXT_LEMONADE_PUBLIC_KEY: marker },
    });
    assert.equal(child.error, undefined);
    assert.equal(child.status, 1);
    assert.equal(child.stdout, '');
    assert.match(child.stderr, /NUXT_LEMONADE_PROJECT_ID.*NUXT_LEMONADE_PUBLIC_KEY/);
    assert.ok(!child.stderr.includes(marker));
    assert.ok(!child.stderr.includes('Error:') && !child.stderr.includes(' at '), 'The check prints a safe category, not a stack trace');
});
