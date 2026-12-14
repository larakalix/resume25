import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { after, before, test } from 'node:test';
import { projects } from '../src/data/projects.ts';
import { posts } from '../src/data/posts.ts';

const document = JSON.parse(await readFile('src/content/resume.json', 'utf8'));
const origin = 'http://127.0.0.1:4184';
let server;

before(async () => {
    server = spawn(process.execPath, ['.output/server/index.mjs'], {
        env: { ...process.env, HOST: '127.0.0.1', PORT: '4184' },
        stdio: ['ignore', 'pipe', 'pipe'],
    });
    const timeout = setTimeout(() => server.kill(), 10000);
    const ready = await Promise.race([
        once(server.stdout, 'data').then(([chunk]) => chunk.toString().includes('Listening')),
        once(server, 'exit').then(() => false),
    ]);
    clearTimeout(timeout);
    assert.ok(ready, 'Production preview must start');
});

after(() => { server?.kill(); });

const bodyOf = html => html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, '');
const decode = html => html.replaceAll('&amp;', '&').replaceAll('&#39;', "'").replaceAll('&quot;', '"').replaceAll('&lt;', '<').replaceAll('&gt;', '>');
const pageHtml = path => readFile(`.output/public${path === '/' ? '' : path}/index.html`, 'utf8');
const pages = [
    ['/', document.profile.name],
    ['/projects', 'Projects'],
    ['/blog', posts[0].title],
    ['/contact', 'Get in touch'],
    ['/resume', 'Download text resume'],
    ...posts.map(post => [`/post/${post.slug}`, post.title]),
];

for (const [path, expectedContent] of pages) {
    test(`${path} has source content, metadata and one primary heading without JavaScript`, async () => {
        const html = await pageHtml(path);
        const body = decode(bodyOf(html));
        assert.ok(body.includes(expectedContent), 'Content must exist without executing JavaScript');
        assert.equal((body.match(/<h1\b/g) ?? []).length, 1);
        assert.match(html, /name="description" content="[^"]+"/);
        assert.equal((await fetch(`${origin}${path}`)).status, 200);
    });
}

test('project gallery preserves every project, destination, tag and static responsive preview', async () => {
    const html = await pageHtml('/projects');
    const body = decode(bodyOf(html));
    const images = [...body.matchAll(/<img\b[^>]*>/g)].map(match => match[0]);
    assert.equal(images.length, projects.length);
    for (const project of projects) {
        assert.ok(body.includes(project.name));
        assert.ok(body.includes(project.description));
        assert.ok(body.includes(`href="${project.url}"`));
        for (const tag of project.tags) assert.ok(body.includes(tag));
    }
    for (const image of images) {
        assert.ok(!image.includes('.gif'));
        assert.match(image, /loading="(?:lazy|eager)"/);
        assert.match(image, /srcset="[^"]+\.webp/);
        assert.match(image, /width="\d+"/);
        assert.match(image, /height="\d+"/);
        const urls = [...image.matchAll(/\/img\/[a-z0-9-]+\.webp/g)].map(match => match[0]);
        for (const url of new Set(urls)) assert.ok((await stat(`.output/public${url}`)).size < 100000);
    }
    assert.match(body, /aria-label="Filter projects by technology"/);
    for (const label of ['All', 'Nuxt', 'React', 'Next.js', 'Astro', 'Elixir']) assert.ok(body.includes(label));
    const projectHeadings = [...body.matchAll(/<h2\b[^>]*>[\s\S]*?<\/h2>/g)].map(match => match[0]);
    assert.ok(projectHeadings[0].includes('Booqself'));
    assert.ok(projectHeadings[1].includes('Lemonade CMS'));
});

test('article listing and detail pages preserve publication order, authored bodies and adjacent routes', async () => {
    const sorted = [...posts].sort((a, b) => b.date.localeCompare(a.date));
    const listing = decode(bodyOf(await pageHtml('/blog')));
    let lastPosition = -1;
    for (const [index, post] of sorted.entries()) {
        const position = listing.indexOf(`href="/post/${post.slug}"`);
        assert.ok(position > lastPosition, `${post.slug} must appear in publication order`);
        lastPosition = position;
        const body = decode(bodyOf(await pageHtml(`/post/${post.slug}`)));
        assert.ok(body.includes(`datetime="${post.date}"`));
        assert.ok(body.includes(post.excerpt));
        assert.ok(body.includes('id="article-body"'));
        const sourceHeadings = [...post.content.matchAll(/<h2>([^<]+)<\/h2>/g)].map(match => match[1]);
        for (const heading of sourceHeadings) assert.ok(body.includes(heading));
        for (const adjacent of [sorted[index - 1], sorted[index + 1]].filter(Boolean)) {
            const nav = body.match(/<nav\b[^>]*aria-label="More articles"[^>]*>[\s\S]*?<\/nav>/)?.[0];
            assert.ok(nav?.includes(`href="/post/${adjacent.slug}"`));
        }
    }
});

test('contact renders the source email, phone and configured public destinations', async () => {
    const body = decode(bodyOf(await pageHtml('/contact')));
    const { createContentConfig } = await import('../src/config/create-content-config.ts');
    const config = createContentConfig(document);
    assert.ok(body.includes(`href="mailto:${document.profile.email}"`));
    assert.ok(body.includes(document.profile.email));
    assert.ok(body.includes(`href="${document.profile.phoneHref}"`));
    assert.ok(body.includes(document.profile.location));
    assert.ok(body.includes('Copy email'));
    assert.match(body, /role="status"[^>]*aria-live="polite"/);
    for (const link of [...config.contactLinks, ...config.socials]) assert.ok(body.includes(`href="${link.href}"`));
    assert.ok(!/<form\b/.test(body), 'Contact actions use real source destinations');
});

test('resume retains every role, achievement, skill, qualification, language and download', async () => {
    const html = decode(bodyOf(await pageHtml('/resume')));
    const text = await readFile('public/ivan-lara-resume.txt', 'utf8');
    for (const role of document.experience) {
        assert.ok(html.includes(role.company));
        assert.ok(html.includes(role.role));
        assert.ok(html.includes(`datetime="${role.startDate}"`));
        if (role.endDate) assert.ok(html.includes(`datetime="${role.endDate}"`));
        else assert.ok(html.includes('Present'));
        for (const highlight of role.highlights) {
            assert.ok(html.includes(highlight.text), `Print-ready achievement missing: ${highlight.id}`);
            assert.ok(text.includes(highlight.text));
        }
        for (const technology of role.technologies) assert.ok(html.includes(technology));
    }
    for (const group of document.skillGroups) {
        assert.ok(html.includes(group.label));
        for (const skill of group.items) assert.ok(html.includes(skill));
    }
    for (const item of document.education) {
        for (const field of ['institution', 'qualification', 'status']) assert.ok(html.includes(item[field]));
    }
    for (const item of document.certifications) {
        assert.ok(html.includes(item.issuer));
        assert.ok(html.includes(item.name));
    }
    for (const item of document.languages) {
        assert.ok(html.includes(item.name));
        assert.ok(html.includes(item.proficiency));
    }
    assert.ok(html.includes('Expand all'));
    assert.ok(html.includes(document.profile.phoneHref));
    assert.equal(text.includes('Present'), document.experience.some(role => role.endDate === null));
    assert.ok(html.includes(`href="${document.downloads.pdf}"`));
    assert.ok(html.includes(`href="${document.downloads.text}"`));
    const pdf = await fetch(`${origin}${document.downloads.pdf}`);
    assert.equal(pdf.status, 200);
    assert.match(pdf.headers.get('content-type'), /application\/pdf/);
    assert.deepEqual(Buffer.from(await pdf.arrayBuffer()), await readFile('public/ivan-lara-resume.pdf'));
    const textResponse = await fetch(`${origin}${document.downloads.text}`);
    assert.equal(textResponse.status, 200);
    assert.equal(await textResponse.text(), text);
});

test('homepage retains source identity and professional navigation', async () => {
    const html = await pageHtml('/');
    const body = decode(bodyOf(html));
    assert.ok(body.includes(document.profile.name));
    assert.ok(body.includes(document.profile.headline));
    const { createContentConfig } = await import('../src/config/create-content-config.ts');
    assert.ok(body.includes(createContentConfig(document).pages.get('home').subtitle));
    assert.ok(html.includes(document.profile.summary), 'The full professional summary remains in metadata');
    assert.ok(!body.includes('data-experience='));
    assert.ok(!body.includes('data-scene='));
    assert.ok(!body.includes('/models/'));
    assert.ok(!body.includes('.gif'));
    assert.ok(!/<meta[^>]+name="robots"[^>]+noindex/.test(html));
    for (const project of projects.slice(0, 3)) {
        assert.ok(body.includes(project.name));
        assert.ok(body.includes(`href="${project.url}"`));
    }
    assert.ok(!body.includes('data-project-preview-trigger'), 'Retired preview UI must not ship');
    assert.ok(!body.includes('project-card-interactive'), 'The fresh UI excludes the retired card-play surface');
    assert.ok(!body.includes('Play with the projects'));
    for (const [path] of pages) {
        const page = await pageHtml(path);
        const nav = page.match(/<nav\b[^>]*aria-label="Main navigation"[^>]*>[\s\S]*?<\/nav>/)?.[0];
        assert.ok(nav, path);
        const anchors = nav.match(/<a\b[^>]*>/g) ?? [];
        for (const destination of ['/blog', '/projects', '/resume', '/contact']) {
            assert.ok(anchors.some(anchor => anchor.includes(`href="${destination}"`)), `${path}: ${destination}`);
        }
        if (path !== '/') {
            const header = page.match(/<header\b[^>]*class="f-header"[^>]*>[\s\S]*?<\/header>/)?.[0];
            const headerAnchors = header?.match(/<a\b[^>]*>/g) ?? [];
            assert.ok(headerAnchors.some(anchor => anchor.includes('href="/"') && /aria-label="[^"]+ home"/.test(anchor)), `${path}: accessible home link`);
            const expected = path.startsWith('/post/') ? '/blog' : path;
            assert.ok(anchors.some(anchor => anchor.includes(`href="${expected}"`) && /aria-current="(?:page|true)"/.test(anchor)), path);
        }
    }
});

test('missing articles and unknown pages return 404 without redirects', async () => {
    const paths = ['/post/does-not-exist', '/does-not-exist', '/not-found'];
    for (const path of paths) {
        const response = await fetch(`${origin}${path}`, { redirect: 'manual', headers: { accept: 'text/html' } });
        assert.equal(response.status, 404, path);
        const html = await response.text();
        assert.match(html, /Page not found/);
        assert.match(html, /noindex/);
    }
});

test('the fresh personal index binds writing and experience to the published source', async () => {
    const body = decode(bodyOf(await pageHtml('/')));
    const latest = [...posts].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 2);
    for (const article of latest) {
        assert.ok(body.includes(article.title));
        assert.ok(body.includes('href="/post/' + article.slug + '"'));
    }
    for (const role of document.experience.slice(0, 3)) {
        assert.ok(body.includes(role.company));
        assert.ok(body.includes(role.role));
        assert.ok(body.includes('href="/resume#role-' + role.id + '"'));
    }
    assert.ok(body.includes('href="mailto:' + document.profile.email + '"'));
    assert.match(body, /<details\b[^>]*class="f-mobile-menu"/);
    assert.match(body, /<summary\b[^>]*aria-label="Toggle navigation menu"/);
    assert.ok(!body.includes('Subscribe'), 'Contact remains a working destination rather than an unconnected newsletter form');
});

test('homepage eager JavaScript excludes full resume achievements and article bodies', async () => {
    const { clientBundleReport } = await import('../scripts/client-bundle-report.mjs');
    const report = await clientBundleReport();
    const scripts = (await Promise.all(report.files.map(path => readFile(`.output/public/${path}`, 'utf8')))).join('\n');
    for (const role of document.experience) {
        for (const highlight of role.highlights) assert.ok(!scripts.includes(highlight.text), `Unneeded achievement shipped: ${role.id}`);
    }
    for (const post of posts) {
        const bodyHeading = post.content.match(/<h2>([^<]+)<\/h2>/)?.[1];
        assert.ok(bodyHeading, `Article fixture needs a body heading: ${post.slug}`);
        assert.ok(!scripts.includes(bodyHeading), `Article body shipped: ${post.slug}`);
    }
    assert.ok(report.initialJsBytes > 0);
});

test('public content APIs retain source parity, summary DTOs and article adjacency', async () => {
    const { createContentConfig } = await import('../src/config/create-content-config.ts');
    const { pages, ...settings } = createContentConfig(document);
    const site = await (await fetch(`${origin}/api/portfolio/site`)).json();
    assert.deepEqual(site, { ...settings, profile: document.profile, pages: Object.fromEntries(pages) });
    const home = await (await fetch(`${origin}/api/portfolio/home`)).json();
    assert.deepEqual(home.profile, document.profile);
    assert.deepEqual(home.skillGroups, document.skillGroups);
    assert.deepEqual(home.projects, projects.slice(0, 3));
    assert.deepEqual(home.projects.map(project => project.name), ['Booqself', 'Lemonade CMS', 'Isobar Studio']);
    assert.equal(home.experience.length, document.experience.length);
    assert.ok(home.experience.every(role => !('highlights' in role)));
    assert.ok(home.articles.every(article => !('content' in article)));
    assert.deepEqual(await (await fetch(`${origin}/api/portfolio/profile`)).json(), document.profile);
    assert.deepEqual(await (await fetch(`${origin}/api/portfolio/resume`)).json(), document);
    assert.deepEqual(await (await fetch(`${origin}/api/portfolio/projects`)).json(), projects);
    const listing = await (await fetch(`${origin}/api/portfolio/articles/list`)).json();
    const sorted = [...posts].sort((a, b) => b.date.localeCompare(a.date));
    assert.deepEqual(listing.map(article => article.id), sorted.map(post => post.id));
    assert.ok(listing.every(article => !('content' in article)));
    for (const [index, post] of sorted.entries()) {
        const result = await (await fetch(`${origin}/api/portfolio/articles/${post.slug}`)).json();
        assert.deepEqual(result.article, post);
        assert.equal(result.previous?.id ?? null, sorted[index - 1]?.id ?? null);
        assert.equal(result.next?.id ?? null, sorted[index + 1]?.id ?? null);
    }
    assert.equal((await fetch(`${origin}/api/portfolio/articles/does-not-exist`)).status, 404);
});

test('uncached CMS requests return a redacted service error without leaking credentials', async () => {
    const secret = 'invalid-key-do-not-expose-in-responses';
    const failing = spawn(process.execPath, ['.output/server/index.mjs'], {
        env: { ...process.env, HOST: '127.0.0.1', PORT: '4185', NUXT_CONTENT_PROVIDER: 'lemonade', NUXT_LEMONADE_PROJECT_ID: '10000000-0000-4000-8000-000000000001', NUXT_LEMONADE_PUBLIC_KEY: secret },
        stdio: ['ignore', 'pipe', 'pipe'],
    });
    try {
        const ready = await Promise.race([once(failing.stdout, 'data').then(([chunk]) => chunk.toString().includes('Listening')), once(failing, 'exit').then(() => false)]);
        assert.ok(ready);
        // Published API snapshots stay frozen until rebuild; exercise a route that reaches the server source.
        const response = await fetch('http://127.0.0.1:4185/api/portfolio/articles/unpublished-probe');
        assert.equal(response.status, 503);
        const body = await response.text();
        assert.ok(body.includes('Portfolio content is temporarily unavailable'));
        assert.ok(!body.includes(secret));
        assert.ok(!body.includes('publicKey'));
    } finally { failing.kill(); }
});

test('the social preview remains served from the generated site', async () => {
    const response = await fetch(`${origin}/social-preview.png`);
    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-type'), /image\/png/);
});
