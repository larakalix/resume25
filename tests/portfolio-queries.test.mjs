import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile } from 'node:fs/promises';
import { createPortfolioQueries } from '../src/application/content/portfolio-queries.ts';
import { createMockRepositories } from '../src/infrastructure/content/mock-repositories.ts';
import { filterProjects } from '../src/utils/project-filters.ts';

const source = JSON.parse(await readFile('src/content/resume.json', 'utf8'));

const project = (id, name, tags = []) => ({ id, name, tags, description: 'Fixture project', image: '/fixture.webp', url: 'https://example.com' });

test('mock repositories preserve source facts and isolate callers from mutation', async () => {
    const repositories = createMockRepositories();
    const first = await repositories.resume.getResume();
    assert.deepEqual(first, source);
    first.profile.name = 'changed by caller';
    first.experience[0].highlights.length = 0;
    assert.deepEqual(await repositories.resume.getResume(), source);
    const posts = await repositories.articles.listArticles();
    assert.ok(posts.every(post => !('content' in post)));
});

test('application queries accept replacement repositories and preserve current roles', async () => {
    const repositories = createMockRepositories();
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
    const queries = createPortfolioQueries({ ...createMockRepositories(), projects: { async listProjects() { return projects; } } });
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
    const queries = createPortfolioQueries({ ...createMockRepositories(), projects: { async listProjects() { return projects; } } });
    assert.deepEqual((await queries.listProjects()).map(item => item.id), ['external-booking', 'external-cms', 'archive', 'other']);
});

test('project ordering retains missing-project and technology-filter semantics', async () => {
    const projects = [
        project('first-nuxt', 'First Nuxt project', ['Nuxt']),
        project('lemonade-cms', 'Lemonade CMS', ['Elixir']),
        project('second-nuxt', 'Second Nuxt project', ['Nuxt']),
    ];
    const queries = createPortfolioQueries({ ...createMockRepositories(), projects: { async listProjects() { return projects; } } });
    const ordered = await queries.listProjects();
    assert.deepEqual(ordered.map(item => item.id), ['lemonade-cms', 'first-nuxt', 'second-nuxt']);
    assert.deepEqual(filterProjects(ordered, 'nuxt').map(item => item.id), ['first-nuxt', 'second-nuxt']);
    assert.deepEqual(filterProjects(ordered, 'react'), []);
    assert.deepEqual((await queries.getHome()).projects, ordered);
});

test('missing articles, empty collections and repository failures retain their meaning', async () => {
    const repositories = createMockRepositories();
    const queries = createPortfolioQueries({ ...repositories, articles: { async listArticles() { return []; }, async findArticle() { return null; } }, projects: { async listProjects() { return []; } } });
    assert.equal(await queries.getArticle('missing'), null);
    assert.deepEqual((await queries.getHome()).projects, []);
    assert.deepEqual((await queries.getHome()).articles, []);
    const failed = createPortfolioQueries({ ...repositories, profile: { async getProfile() { throw new Error('Source unavailable'); } } });
    await assert.rejects(failed.getHome(), /Source unavailable/);
});

test('adjacent articles follow date order and preserve authored content', async () => {
    const queries = createPortfolioQueries(createMockRepositories());
    const articles = await queries.listArticles();
    for (const [index, article] of articles.entries()) {
        const result = await queries.getArticle(article.slug);
        assert.equal(result.previous?.id ?? null, articles[index - 1]?.id ?? null);
        assert.equal(result.next?.id ?? null, articles[index + 1]?.id ?? null);
        assert.ok(result.article.content.length > 0);
    }
});
