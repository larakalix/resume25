import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile } from 'node:fs/promises';
import { createPortfolioQueries } from '../src/application/content/portfolio-queries.ts';
import { createLocalRepositories } from '../src/infrastructure/content/local-repositories.ts';
import { createSnapshotRepositories } from '../src/infrastructure/content/snapshot-repositories.ts';
import { createContentConfig } from '../src/config/create-content-config.ts';
import { filterProjects } from '../src/utils/project-filters.ts';

const source = JSON.parse(await readFile('src/content/resume.json', 'utf8'));

const project = (id, name, tags = []) => ({ id, name, tags, description: 'Fixture project', image: '/fixture.webp', url: 'https://example.com' });
const publication = () => ({
    projects: [project('provider-project', 'Provider project')],
    posts: [{ id: 'provider-article', title: 'Provider article', slug: 'provider-article', excerpt: 'Published excerpt', content: '<p>Published body</p>', date: '2026-12-09', tags: ['Content'] }],
    resume: structuredClone(source),
    config: createContentConfig(source),
});

test('publication repositories isolate provider input, return JSON-safe settings, and keep summaries lean', async () => {
    const snapshot = publication();
    snapshot.resume.profile.name = 'Provider person';
    snapshot.config.app.title = 'Provider portfolio';
    const repositories = createSnapshotRepositories(snapshot);
    snapshot.projects[0].name = 'Changed after ingestion';
    snapshot.posts[0].content = 'Changed after ingestion';
    snapshot.resume.profile.name = 'Changed after ingestion';
    snapshot.config.pages.get('home').subtitle = 'Changed after ingestion';

    const site = await repositories.site.getSite();
    assert.equal(site.app.title, 'Provider portfolio');
    assert.equal(site.profile.name, 'Provider person');
    assert.equal(site.pages.home.subtitle, createContentConfig(source).pages.get('home').subtitle);
    assert.deepEqual(JSON.parse(JSON.stringify(site)), site);
    site.pages.home.subtitle = 'Changed by caller';
    site.profile.name = 'Changed by caller';
    site.navItems.length = 0;
    assert.equal((await repositories.site.getSite()).navItems.length, snapshot.config.navItems.length);
    assert.notEqual((await repositories.site.getSite()).pages.home.subtitle, 'Changed by caller');
    assert.equal((await repositories.site.getSite()).profile.name, 'Provider person');
    assert.equal((await repositories.profile.getProfile()).name, 'Provider person');
    assert.equal((await repositories.projects.listProjects())[0].name, 'Provider project');
    assert.equal((await repositories.articles.findArticle('provider-article')).content, '<p>Published body</p>');
    assert.ok((await repositories.articles.listArticles()).every(item => !('content' in item)));
    assert.ok((await repositories.resume.listRecentRoles(1)).every(item => !('highlights' in item)));
});

test('publication boundaries reject duplicate identities, duplicate slugs and unsafe site destinations', () => {
    const duplicateProject = publication();
    duplicateProject.projects.push({ ...duplicateProject.projects[0] });
    assert.throws(() => createSnapshotRepositories(duplicateProject), /Duplicate project identity/);
    const duplicateArticle = publication();
    duplicateArticle.posts.push({ ...duplicateArticle.posts[0] });
    assert.throws(() => createSnapshotRepositories(duplicateArticle), /Duplicate article identity/);
    const duplicateSlug = publication();
    duplicateSlug.posts.push({ ...duplicateSlug.posts[0], id: 'another-article' });
    assert.throws(() => createSnapshotRepositories(duplicateSlug), /Duplicate article slug/);
    const unsafeSite = publication();
    unsafeSite.config.socials[0].href = 'javascript:alert(1)';
    assert.throws(() => createSnapshotRepositories(unsafeSite));
    const unsafePage = publication();
    unsafePage.config.pages.get('home').action.href = 'javascript:alert(1)';
    assert.throws(() => createSnapshotRepositories(unsafePage));
});

test('local repositories preserve source facts and isolate callers from mutation', async () => {
    const repositories = createLocalRepositories();
    const first = await repositories.resume.getResume();
    assert.deepEqual(first, source);
    first.profile.name = 'changed by caller';
    first.experience[0].highlights.length = 0;
    assert.deepEqual(await repositories.resume.getResume(), source);
    const posts = await repositories.articles.listArticles();
    assert.ok(posts.every(post => !('content' in post)));
});

test('application queries accept replacement repositories and preserve current roles', async () => {
    const repositories = createLocalRepositories();
    const role = { id: 'fixture-current', company: 'Fixture company', role: 'Fixture role', startDate: '2026-01', endDate: null };
    const queries = createPortfolioQueries({
        ...repositories,
        resume: {
            ...repositories.resume,
            async getResume() { return { ...source, experience: [{ ...source.experience[0], ...role }] }; },
        },
    });
    const home = await queries.getHome();
    assert.deepEqual(home.experience, [role]);
    assert.ok(home.articles.every((post, index) => index === 0 || post.date <= home.articles[index - 1].date));
    assert.ok(home.articles.every(post => !('content' in post)));
});

test('project queries prioritize canonical IDs before slicing home and preserve the remaining source order', async () => {
    const projects = Object.freeze([
        project('first-other', 'First other'),
        project('lemonade-cms', 'Renamed CMS'),
        project('second-other', 'Second other'),
        project('cm9xsg6r6000208ky665y9123', 'Renamed booking product'),
        project('third-other', 'Third other'),
    ]);
    const queries = createPortfolioQueries({ ...createLocalRepositories(), projects: { async listProjects() { return projects; } } });
    const ordered = await queries.listProjects();
    assert.deepEqual(ordered.map(item => item.id), ['cm9xsg6r6000208ky665y9123', 'lemonade-cms', 'first-other', 'second-other', 'third-other']);
    assert.deepEqual((await queries.getHome()).projects, [projects[3], projects[1], projects[0]]);
    assert.deepEqual(projects.map(item => item.id), ['first-other', 'lemonade-cms', 'second-other', 'cm9xsg6r6000208ky665y9123', 'third-other']);
    assert.notEqual(ordered, projects);
    assert.equal(ordered[0], projects[3]);
});

test('external project IDs use exact normalized names without promoting similarly named projects', async () => {
    const projects = [
        project('archive', 'Booqself archive'),
        project('external-cms', '  LEMONADE CMS  '),
        project('other', 'Other project'),
        project('external-booking', '  bOoQsElF  '),
    ];
    const queries = createPortfolioQueries({ ...createLocalRepositories(), projects: { async listProjects() { return projects; } } });
    assert.deepEqual((await queries.listProjects()).map(item => item.id), ['external-booking', 'external-cms', 'archive', 'other']);
});

test('project ordering retains missing-project and technology-filter semantics', async () => {
    const projects = [
        project('first-nuxt', 'First Nuxt project', ['Nuxt']),
        project('lemonade-cms', 'Lemonade CMS', ['Elixir']),
        project('second-nuxt', 'Second Nuxt project', ['Nuxt']),
    ];
    const queries = createPortfolioQueries({ ...createLocalRepositories(), projects: { async listProjects() { return projects; } } });
    const ordered = await queries.listProjects();
    assert.deepEqual(ordered.map(item => item.id), ['lemonade-cms', 'first-nuxt', 'second-nuxt']);
    assert.deepEqual(filterProjects(ordered, 'nuxt').map(item => item.id), ['first-nuxt', 'second-nuxt']);
    assert.deepEqual(filterProjects(ordered, 'react'), []);
    assert.deepEqual((await queries.getHome()).projects, ordered);
});

test('missing articles, empty collections and repository failures retain their meaning', async () => {
    const repositories = createLocalRepositories();
    const queries = createPortfolioQueries({ ...repositories, articles: { async listArticles() { return []; }, async findArticle() { return null; } }, projects: { async listProjects() { return []; } } });
    assert.equal(await queries.getArticle('missing'), null);
    assert.deepEqual((await queries.getHome()).projects, []);
    assert.deepEqual((await queries.getHome()).articles, []);
    const failed = createPortfolioQueries({ ...repositories, profile: { async getProfile() { throw new Error('Source unavailable'); } } });
    await assert.rejects(failed.getHome(), /Source unavailable/);
});

test('adjacent articles follow date order and preserve authored content', async () => {
    const queries = createPortfolioQueries(createLocalRepositories());
    const articles = await queries.listArticles();
    for (const [index, article] of articles.entries()) {
        const result = await queries.getArticle(article.slug);
        assert.equal(result.previous?.id ?? null, articles[index - 1]?.id ?? null);
        assert.equal(result.next?.id ?? null, articles[index + 1]?.id ?? null);
        assert.ok(result.article.content.length > 0);
    }
});
