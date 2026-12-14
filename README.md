# Ivan Lara — portfolio and resume

A Nuxt 4 portfolio for recruiters and prospective clients, using the [Felix](https://felix-nextjs-template-liard.vercel.app/) reference: compact Geist typography, a centered content column, stone light/dark themes, upright branding, and native controls. A user-approved homepage refinement adds a stronger personal lead, permanent project previews, and scoped blue accents within the same shared layout. Current visual rules are in [DESIGN.md](DESIGN.md).

The public routes are `/`, `/projects`, `/blog`, `/resume`, `/contact`, and `/post/:slug`. Home introduces Ivan in North Carolina with a clear lead, a compact GitHub/email/resume action row, three framed screenshot previews with full project descriptions, two articles, four experience summaries, and direct contact actions. The shared header, footer, cursor, theme behavior, and other pages retain the Felix baseline. Projects provide technology filters and full project studies; writing is grouped by year. Native search covers pages, projects, and articles. The resume includes native detail disclosures, downloads, and complete print output. Contact provides email, phone, social destinations, and email copying.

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

The [cleanup report](docs/cleanup.md) records its baseline check scope; verification of this content-provider integration is separate. [Performance guidance](docs/performance.md) explains measurement scope.

## Content sources and Lemonade

The same provider-neutral contracts serve the bundled local data or Lemonade published content. `NUXT_CONTENT_PROVIDER=local` is the default. The installed `@lemonadecms/client` 0.2.4 is used on the server; no separate Nuxt module is required. Site settings, navigation, page copy, profile, projects, articles, and resume come from the selected source.

The bundled local dataset contains 11 projects, 3 articles, 7 roles with 60 achievements, 5 skill groups, 1 education record with degree paperwork pending, 1 certification, and 2 languages. Its sources are [projects](src/data/projects.ts), [articles](src/data/posts.ts), [resume JSON](src/content/resume.json), and [shared site/page configuration](src/config/create-content-config.ts). CMS data uses the same published models and validation. See [content architecture](docs/content-architecture.md).

To use Lemonade, follow the [seven-model setup and publication guide](cms/lemonade/README.md), then fill the local `.env` values from [.env.example](.env.example):

| Variable | Value |
| --- | --- |
| `NUXT_CONTENT_PROVIDER` | `local` initially; switch to `lemonade` after publishing the content graph |
| `NUXT_LEMONADE_PROJECT_ID` | Workspace UUID |
| `NUXT_LEMONADE_PUBLIC_KEY` | Published-delivery key with read access to all seven models; its scope selects the environment |
| `NUXT_LEMONADE_LOCALE` | Optional; empty uses the workspace default locale |
| `NUXT_LEMONADE_ROOT_ENTRY_ID` | Optional `site_settings` entry UUID; select it explicitly when multiple roots are published |
| `NUXT_LEMONADE_CACHE_TTL_SECONDS` | Validated server snapshot cache, default `60`; accepts `0`–`3600` |

These settings are private server runtime configuration despite the SDK's `publicKey` name. Enter credentials in `.env` or the deployment environment, keep `.env` uncommitted, and restart dev after changing it. The SDK uses `https://api.lemonadecms.com`; environment selection comes from key scope rather than an SDK environment/base-URL option.

After selecting `lemonade`, run:

```sh
pnpm cms:check
pnpm dev
```

The check reads published content and reports the selected provider and counts. Confirm it reports `lemonade`; leaving the default provider checks only local content. The app surfaces CMS configuration, validation, or fetch failures instead of substituting local data. No remote CMS has been connected, imported, or published for this change; the user supplies credentials and content later.

## Publication and downloads

Public pages and read-only API snapshots remain prerendered. After publishing CMS edits or changing provider/credentials, build or generate again and redeploy. The 60-second cache governs live server reads; it does not refresh deployed static/prerendered pages automatically. Article page and API routes are discovered from the selected source during prerendering.

`dev`, `build`, and `generate` prepare a lightweight bootstrap profile and the text resume from that same selected source. Pages receive article and experience summaries through the query layer; no duplicate generated summary files are needed. Edit local source files when using `local`, or publish the referenced CMS entries when using `lemonade`. The generated profile is a derived file used by the error shell. A local `.txt` download path is generated inside `public/`; an external text-download URL remains source-controlled and is not written locally. The PDF is uploaded/replaced separately. Source download URLs stay authoritative, and resume print output includes every achievement regardless of disclosure state.

Offline migration files can be regenerated from the bundled local data:

```sh
pnpm content:export:lemonade
```

Once the seven models exist, upload [cms/lemonade/entries.json](cms/lemonade/entries.json) through **Environments → Import & export**. This native content-only file contains all 28 linked drafts; Lemonade resolves its file-local references automatically. The [Lemonade guide](cms/lemonade/README.md) also covers the model template, separate guided project/article imports and custom-migration seed graph. Export and check commands do not create entries, upload media, or publish content.

## Assets and runtime configuration

Project studies use committed responsive WebPs through a local Nuxt Image provider. Original demo GIF URLs, source captures, the manifest, portrait/provenance, Geist license, favicons, social preview, and resume downloads remain content assets. [Asset provenance](docs/asset-provenance.md) records their sources and regeneration method.

The interface supports light/dark themes, visible keyboard focus, native navigation, and reduced-motion alternatives. Page content uses a short exit fade and a staggered upward reveal; shared navigation stays in place, section-link entries preserve their scroll position, and reduced motion skips the animation. A decorative cursor aura is limited to fine mouse input with hover and no reduced-motion preference. Native links remain usable without it. Technology filters retain URL state and browser history; contact copying keeps its email destination available on failure.

Set `NUXT_PUBLIC_SITE_URL` to the deployed HTTPS origin before building for canonical and absolute social-preview URLs. Optional client-only PostHog uses `NUXT_PUBLIC_POSTHOG_PROJECT_TOKEN` and `NUXT_PUBLIC_POSTHOG_HOST`, loads after rendering, and queues early event calls. Keep CMS credentials in private server runtime configuration. Contact uses direct destinations rather than a message-delivery service.
