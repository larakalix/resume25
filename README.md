# Ivan Lara — portfolio and resume

A Nuxt 4 portfolio for recruiters and prospective clients. The restored original peach layout places the introduction and navigation sidebar beside compact recent-project rows, stacking them on smaller screens. Peach, charcoal, rust accents and locally bundled Inter Variable carry the identity. The original visual structure is adapted to the current typed content queries and CMS architecture. See the [design rules](DESIGN.md) and [restoration record](docs/portfolio-motion-direction.md).

The public routes are `/`, `/projects`, `/blog`, `/resume`, `/contact`, and `/post/:slug`. The earlier 3D experiences and their supporting assets have been removed. See [design rules](DESIGN.md) and [cleanup scope](docs/cleanup-2026-11-17.md).

## Development

Use Node.js 22.18+ for native TypeScript imports in content scripts, and pnpm 10.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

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

Run the production site tests and bundle report after `build`. `build` produces a Nitro server with prerendered public pages and read-only content API snapshots. `generate` produces a static site in `.output/public`; a static host must serve `404.html` with HTTP status 404 for unknown URLs. These commands do not deploy the site. Contact uses email, phone, and social links; there is no message-delivery service.

## Content and CMS preparation

The canonical sources retain 11 projects, 3 articles, 7 roles with 60 achievements, 5 skill groups, 1 education record with degree paperwork pending, 1 certification, and 2 languages. Booqself and Lemonade CMS lead the project lists; Isobar Studio completes the homepage selection. Screenshot sources and regeneration details are recorded in [asset provenance](docs/asset-provenance.md).

- `src/data/projects.ts`: project descriptions, destinations, tags, and original preview/demo paths.
- `src/data/posts.ts`: authored articles and stable slugs. HTML is trusted local content; sanitize remotely editable HTML in a future CMS adapter.
- `src/content/resume.json`: source-backed profile, professional facts, contacts, and download paths. [Resume model](src/content/README.md).
- `src/config/create-content-config.ts`: shared navigation, page copy, contact links, and SEO configuration.

Typed models and repository contracts feed application queries, validated mock repositories, Nitro APIs, and Nuxt `useAsyncData` wrappers. Replace the repositories at `src/server/utils/portfolio.ts` to connect a CMS. No external content source is connected. [Architecture and migration steps](docs/content-architecture.md).

`pnpm dev`, `pnpm build`, and `pnpm generate` regenerate lightweight content summaries and the text resume. After changing resume/article sources during development, restart dev or run `node scripts/prepare-resume.mjs`. Do not edit generated summaries directly. The original PDF remains unchanged; the resume page includes every achievement in print output, regardless of disclosure state.

Offline migration files remain available:

```sh
pnpm content:export
pnpm content:export:lemonade
```

The [Contentful export](cms/contentful/README.md) preserves its 13 content types and linked records. The [Lemonade files](cms/lemonade/README.md) include a native seven-model template, guided project/article draft imports, and a complete portable seed graph. Symbolic seed references require resolution to destination entry UUIDs. Neither command uploads media, connects an account, or publishes content.

## Images, behavior, and metadata

Project previews use committed 320/640/960px WebP variants through a local Nuxt Image provider. Original PNG/GIF files and canonical demo paths remain available. Install Pillow and run `python3 scripts/prepare-images.py` after replacing an original image, then commit the derived previews. The original social preview and raster favicon remain; `public/favicon.svg` supplies the new IL monogram. Inter Variable is bundled locally from `@fontsource-variable/inter` 5.3.0; its unmodified OFL license is delivered at `public/fonts/inter-OFL.txt`. No stock, generated or reference-site assets were added. See [asset provenance](docs/asset-provenance.md).

Technology filters preserve `?tech=nuxt`, `?tech=react`, and `?tech=nextjs`, including browser history. Resume disclosures include expand/collapse all. Contact copying keeps the email link usable on failure. Light/dark themes, reduced motion, visible keyboard focus, and source-backed analytics event contracts remain part of the interface. The restored pointer glow follows fine-pointer input, contracts over links/buttons and uses event-scheduled frames without an idle loop. It pauses while hidden, blurred or outside the document, and is disabled for coarse pointers, no-hover input and reduced motion. All text remains readable without enhancement.

Set `NUXT_PUBLIC_SITE_URL` to the deployed HTTPS origin before building to emit canonical and absolute social-preview URLs. It is blank by default. Optional client-only PostHog uses `NUXT_PUBLIC_POSTHOG_PROJECT_TOKEN` and `NUXT_PUBLIC_POSTHOG_HOST`, loads after rendering, and preserves queued event calls. Future CMS credentials belong in private server runtime configuration.

Prior assembly and fluid-letter test totals, captures, bundle figures and review verdicts are historical and do not verify this restoration. Current restoration verification is pending. See [performance](docs/performance.md) for evidence boundaries; historical cleanup scope is in the [cleanup note](docs/cleanup-2026-11-17.md).
