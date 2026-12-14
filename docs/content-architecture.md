# Content architecture

Pages use provider-neutral published data. The server selects `local` or `lemonade` through private runtime configuration; the default is the bundled local source. CMS SDK calls and credentials remain outside page components and browser payloads.

## Contracts and dependency flow

`Pages / universal site plugin → Nuxt payloads → read-only Nitro APIs → application queries → repository contracts → selected source → shared snapshot validation`

| Layer | Responsibility |
| --- | --- |
| [Domain models](../src/domain/content/models.ts) | `PortfolioSource` is a complete publication: projects, posts, resume, and `SiteConfig`. The authoring config uses an ordered `Map` of pages; JSON-safe `SiteContent` uses a page record and includes profile, app, navigation, social, and contact settings. |
| [Repository interfaces](../src/domain/content/repositories.ts) | Profile, project, article, resume, and site-settings contracts. |
| [Snapshot repositories](../src/infrastructure/content/snapshot-repositories.ts) | Validates either provider's complete snapshot, rejects duplicate identities/slugs, and returns detached DTOs and metadata-only article lists. |
| [Content service](../src/infrastructure/content/content-service.ts) | Resolves provider/settings and selects local or Lemonade repositories; coalesces concurrent CMS reads and caches a validated snapshot. |
| [Local source](../src/infrastructure/content/local-repositories.ts) | Combines local projects, articles, resume, and the shared configuration factory using the same snapshot validation. |
| [Lemonade source](../src/infrastructure/content/lemonade-source.ts) | Reads a bounded published graph, follows the selected root, normalizes fields/references, and sanitizes remote article HTML. |
| [Application queries](../src/application/content/portfolio-queries.ts) | Home aggregation, project ordering, article publication order, adjacency, and site settings through repository interfaces. |
| [Server composition](../src/server/utils/portfolio.ts) and [API routes](../src/server/api/portfolio/) | Share the selected source across home/profile/projects/articles/resume/site and convert provider failures to generic 503 responses. Missing article slugs return 404. |
| [Universal site plugin](../src/plugins/portfolio-content.ts) and [useContent](../src/composables/use-content.ts) | Loads `/api/portfolio/site` into `portfolio:site` before the UI, reuses the Nuxt hydration payload, and reconstructs the page `Map` for existing accessors. |
| [Portfolio wrapper](../src/composables/use-portfolio-query.ts) and [article wrapper](../src/composables/use-post.ts) | SSR-aware `useAsyncData`, stable keys, explicit JSON decoding, and refresh/error state. |

The site payload supplies navigation, page copy, profile, and shared settings to the header, footer, and app metadata. `useContent` retains local bootstrap values for an absent payload/error shell; a selected CMS publication failure is surfaced by the universal plugin and server service, not silently replaced with a local publication.

Home requests the profile, first three ordered projects, summaries for all experience roles, first two newest articles, and skill groups; it displays four role summaries. List/home DTOs omit full achievements and article bodies. Resume and article-detail endpoints carry complete records. Presentation behavior such as filters, search, native details, and copying stays independent of provider selection.

## Provider configuration and caching

[.env.example](../.env.example) documents `NUXT_CONTENT_PROVIDER` and private `NUXT_LEMONADE_PROJECT_ID`, `NUXT_LEMONADE_PUBLIC_KEY`, `NUXT_LEMONADE_LOCALE`, `NUXT_LEMONADE_ROOT_ENTRY_ID`, and `NUXT_LEMONADE_CACHE_TTL_SECONDS` settings. `PROJECT_ID` is the workspace UUID. The published-delivery key scopes the environment and must read all seven model keys. The ordinary `@lemonadecms/client` 0.2.4 delivery export uses the fixed `https://api.lemonadecms.com` host; no SDK environment or base-URL option is configured.

CMS snapshots are cached per server process for 60 seconds by default, with concurrent reads sharing one load. TTL accepts 0–3600 seconds; zero disables reuse between completed reads. A failed refresh propagates rather than serving expired or local data. Routes return a generic “Portfolio content is temporarily unavailable” 503 without exposing credential values or vendor errors. Provider/configuration errors also fail preparation and prerendering rather than producing a mixed-source build.

## Published Lemonade graph

The loader reads published `profile`, `project`, `article`, `experience`, `page`, `resume`, and `site_settings` collections, with 100 entries per page, at most 10 pages, and a separate 1,000-entry limit per model. All seven collections must be readable even if a root references an empty collection.

Without an explicit root UUID, exactly one published `site_settings` entry must exist. An optional root UUID selects that published entry. Only the selected root's ordered page/project/article/resume references, then the resume's profile/experience references, form the publication. Unreferenced entries are excluded. Missing, unpublished, wrong-type, duplicate, or invalid references and identities fail the load.

Snake-case CMS fields and embedded components are restored through the shared Lemonade graph adapter, then passed to snapshot validation. Remote article HTML is sanitized by `sanitize-html` before rendering: editorial markup is allowlisted, unsafe scripting/attributes/embeds are removed, and new-tab links receive safe rel values. Local authored HTML remains local source content. The [Lemonade guide](../cms/lemonade/README.md) explains model setup, entry UUID resolution, publication, and the read-only content check.

## Preparation and publication

[Preparation](../scripts/prepare-resume.mjs) reads `.env` and the selected provider before `dev`, `build`, and `generate`. It generates the lightweight bootstrap profile and the text resume from the same published source. Article and experience summaries come directly from query DTOs; they are not duplicated in generated files. The profile is a derived asset for the error shell. Local text paths must resolve to a `.txt` inside `public/`; external text URLs are not written locally. PDF files remain separately maintained, and source download URLs remain authoritative.

[Nuxt configuration](../nuxt.config.ts) retains prerendered public pages and API snapshots and discovers article page/detail-API routes from the selected provider. CMS publication does not instantly change these outputs: rebuild/generate and redeploy after publishing content or changing provider/credentials. Cache TTL applies to actual server reads, not already-deployed static files. Environment variables must also be configured in the deployment's build/server environment; a local `.env` is not shipped as browser configuration.

## Local source and offline exports

[Projects](../src/data/projects.ts), [articles](../src/data/posts.ts), [resume JSON](../src/content/resume.json), and [shared configuration](../src/config/create-content-config.ts) remain the default local source. Stable IDs, original paths/slugs, month precision, qualification status, and achievement order stay explicit. [Resume validation](../src/schemas/resume-schema.ts) and [portfolio validation](../src/schemas/portfolio-schema.ts) also constrain CMS snapshots.

[Lemonade](../cms/lemonade/README.md) offline exports derive from the bundled local data, independently of runtime provider selection. Exports do not connect accounts or write to a remote CMS. The native `entries.json` file groups all linked drafts by existing model key and uses `type:id` references that Lemonade resolves during **Environments → Import & export**. Its source graph is round-trip tested against the complete local publication. The separate migration seed uses symbolic `$ref` objects requiring custom UUID resolution; flat project/article arrays serve the per-collection guided importer. Shared content types live directly in the domain module rather than vendor-specific compatibility wrappers.

## Runtime configuration and verification

`NUXT_PUBLIC_SITE_URL` controls canonical and social-preview URLs. [PostHog](../src/plugins/analytics.client.ts) remains optional and client-only, configured by `NUXT_PUBLIC_POSTHOG_PROJECT_TOKEN` and `NUXT_PUBLIC_POSTHOG_HOST`; event calls wait for its dynamic import while SSR has no analytics provider.

The Lemonade integration is installed and configurable. No remote workspace has been connected, imported, or published for this change. `pnpm cms:check` reads and validates the selected published source; it performs no management writes. Validation results belong to an actual command run, and a local/default-provider check does not prove remote delivery, publication, deployment, or production behavior.
