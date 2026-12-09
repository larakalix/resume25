# Ivan Lara — portfolio and resume

A Nuxt 4 portfolio for recruiters and prospective clients, using the [Felix](https://felix-nextjs-template-liard.vercel.app/) reference: compact Geist typography, a centered content column, stone light/dark themes, upright branding, and native controls. Current visual rules are in [DESIGN.md](DESIGN.md).

The public routes are `/`, `/projects`, `/blog`, `/resume`, `/contact`, and `/post/:slug`. Home introduces Ivan in North Carolina, three projects, two articles, four experience summaries, and direct contact actions. Projects provide technology filters and full project studies; writing is grouped by year. Native search covers pages, projects, and articles. The resume includes native detail disclosures, downloads, and complete print output. Contact provides email, phone, social destinations, and email copying.

## Development

Use Node.js 22.18+ for native TypeScript imports in content scripts, and pnpm 10.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Vue pages and `src/components/felix/` provide the interface; [felix.css](src/assets/css/felix.css) owns shared styling. Nuxt UI supplies UApp, with Nuxt UI/Icon and Tailwind retained as build infrastructure. Visible controls use native HTML and original inline SVG icons.

## Checks and output

```sh
pnpm lint
pnpm typecheck
pnpm test:unit
pnpm build
pnpm test:site
pnpm perf:bundle
pnpm generate
```

Run production site tests and the bundle report after `build`. `build` produces a Nitro server with prerendered public pages and read-only content API snapshots. `generate` produces a static site in `.output/public`; the host must serve `404.html` with HTTP status 404 for unknown URLs. These commands do not deploy the site.

The [cleanup report](docs/cleanup.md) records the completed source, build, content, and browser checks; [performance guidance](docs/performance.md) explains measurement scope.

## Content and CMS

Canonical content contains 11 projects, 3 articles, 7 roles with 60 achievements, 5 skill groups, 1 education record with degree paperwork pending, 1 certification, and 2 languages. Booqself and Lemonade CMS lead the project lists; Isobar Studio completes the homepage selection.

- [Projects](src/data/projects.ts): descriptions, destinations, tags, and image/demo paths.
- [Articles](src/data/posts.ts): authored HTML, publication dates, and stable slugs.
- [Resume](src/content/resume.json): professional facts, contacts, and download paths. See the [resume model](src/content/README.md).
- [Shared configuration](src/config/create-content-config.ts): navigation, page copy, contact links, and SEO templates.

Typed repositories and application queries feed read-only Nitro APIs and SSR-aware Nuxt wrappers. The running source is local; no remote CMS account is connected. [Content architecture](docs/content-architecture.md) describes the contracts and source replacement point.

`dev`, `build`, and `generate` regenerate lightweight summaries and the text resume. After changing resume/article sources during development, restart dev or run `node scripts/prepare-resume.mjs`. Edit canonical sources rather than generated summaries. Replace the PDF separately when its source document changes; resume print output includes every achievement regardless of disclosure state.

Offline migration files can be regenerated with:

```sh
pnpm content:export
pnpm content:export:lemonade
```

The [Contentful files](cms/contentful/README.md) contain schema and linked export records. The [Lemonade files](cms/lemonade/README.md) contain a native template, guided draft-import inputs, and a portable seed graph whose symbolic references require destination UUID resolution. These commands write local files; they do not connect accounts, upload media, or publish entries.

## Assets and runtime configuration

Project studies use committed responsive WebPs through a local Nuxt Image provider. Original demo GIF URLs, source captures, the manifest, portrait/provenance, Geist license, favicons, social preview, and resume downloads remain content assets. [Asset provenance](docs/asset-provenance.md) records their sources and regeneration method.

The interface supports light/dark themes, visible keyboard focus, native navigation, and reduced-motion alternatives. A decorative cursor aura is limited to fine mouse input with hover and no reduced-motion preference. Native links remain usable without it. Technology filters retain URL state and browser history; contact copying keeps its email destination available on failure.

Set `NUXT_PUBLIC_SITE_URL` to the deployed HTTPS origin before building for canonical and absolute social-preview URLs. Optional client-only PostHog uses `NUXT_PUBLIC_POSTHOG_PROJECT_TOKEN` and `NUXT_PUBLIC_POSTHOG_HOST`, loads after rendering, and queues early event calls. Keep CMS credentials in private server runtime configuration. Contact uses direct destinations rather than a message-delivery service.
