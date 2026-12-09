import assert from 'node:assert/strict';
import { test } from 'node:test';
import { filterProjects, normalizeTechnology, resolveProjectFilter } from '../src/utils/project-filters.ts';
import { formatPostDate } from '../src/utils/post-date.ts';
import { formatResumeDate } from '../src/utils/resume-date.ts';
import { copyEmail } from '../src/utils/copy-email.ts';

test('technology filtering handles legacy spelling, invalid queries, and no results without changing source order', () => {
    const projects = [{ tags: ['NextJS'] }, { tags: ['Next.js', 'React'] }, { tags: ['Nuxt'] }];
    assert.equal(normalizeTechnology('Next.js'), 'nextjs');
    assert.deepEqual(filterProjects(projects, 'nextjs'), projects.slice(0, 2));
    assert.deepEqual(filterProjects(projects, 'react'), [projects[1]]);
    assert.deepEqual(filterProjects(projects, 'nuxt'), [projects[2]]);
    assert.deepEqual(filterProjects(projects, 'unknown'), []);
    assert.equal(filterProjects(projects, 'all'), projects);
    for (const query of [undefined, null, ['react'], '', 'javascript:alert(1)']) assert.equal(resolveProjectFilter(query), 'all');
    assert.equal(resolveProjectFilter('react'), 'react');
    for (const technology of ['astro', 'elixir']) {
        assert.equal(resolveProjectFilter(technology), technology);
        const matching = { tags: [technology === 'astro' ? 'Astro' : 'Elixir'] };
        assert.deepEqual(filterProjects([...projects, matching], technology), [matching]);
    }
});
test('published dates stay stable across timezone boundaries', () => {
    assert.equal(formatPostDate('2025-06-15'), 'June 15, 2025');
    assert.equal(formatPostDate('2025-01-01T00:30:00Z'), 'January 1, 2025');
    assert.equal(formatResumeDate('2025-01'), 'Jan 2025');
});
test('copy email reports success and provides an email-link fallback on failure or missing clipboard', async () => {
    let copied;
    assert.match(await copyEmail('hello@example.com', async text => { copied = text; }), /copied/);
    assert.equal(copied, 'hello@example.com');
    assert.match(await copyEmail('hello@example.com', async () => { throw new Error('Denied'); }), /Use the email link/);
    assert.match(await copyEmail('hello@example.com'), /Use the email link/);
});
