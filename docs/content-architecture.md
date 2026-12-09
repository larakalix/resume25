# Content architecture

The site uses validated local professional content behind CMS-independent repository contracts. Pages receive published data through Nuxt query wrappers and do not import CMS SDKs or concrete repositories.

## Dependency flow

`Vue pages → Nuxt query wrappers → Nitro APIs → application queries → repository interfaces ← validated local repositories`

| Layer | Responsibility |
| --- | --- |
| [Domain models](../src/domain/content/models.ts) | Published models and page DTOs without framework or validation-library dependencies. |
| [Repository interfaces](../src/domain/content/repositories.ts) | Narrow profile, project, article, and resume contracts. |
| [Application queries](../src/application/content/portfolio-queries.ts) | Home aggregation, project ordering, publication ordering, and adjacent articles. Receives repository interfaces. |
| [Local repositories](../src/infrastructure/content/mock-repositories.ts) | Validates local projects, articles, and resume; returns detached values and metadata-only article listings. |
| [Server composition](../src/server/utils/portfolio.ts) | Constructs repositories and application queries; the source replacement point. |
| [Read-only APIs](../src/server/api/portfolio/) | Home, profile, projects, article-list, article-detail, and resume endpoints. Missing articles return 404; source errors propagate. |
| [Portfolio wrapper](../src/composables/use-portfolio-query.ts) and [article wrapper](../src/composables/use-post.ts) | SSR-aware `useAsyncData` with stable keys, explicit JSON decoding, and hydration payload reuse. |

Pages receive data, pending/error state, and refresh actions through these wrappers. The home DTO contains the profile, first three projects, summaries for every experience role, first two articles in newest-first order, and skill groups. Home displays four role summaries. Home and list DTOs exclude full achievements and article bodies; resume and article-detail requests carry complete records.

## Canonical sources and publication

- [Projects](../src/data/projects.ts) and [articles](../src/data/posts.ts) own canonical IDs, destinations, image/demo paths, slugs, authored HTML, and publication dates.
- [Resume JSON](../src/content/resume.json) is validated by [resume data](../src/data/resume.ts) and its [schema](../src/schemas/resume-schema.ts). Dates retain month precision; a null end date denotes a genuinely current role. Education status, achievement order, and supplied facts remain explicit.
- [Shared configuration](../src/config/create-content-config.ts) owns navigation, page copy, contacts, and SEO templates, using the generated profile summary.
- [Preparation](../scripts/prepare-resume.mjs) derives the text resume and lightweight summaries before development, build, and generation. Edit canonical sources and regenerate. Replace the source PDF separately when its document changes.

Both build modes prerender public pages, article routes, and read-only local API snapshots. Explicit JSON decoding supports static refresh/navigation without a running Nuxt server. Static publication requires rebuilding when content changes. Resume print styles include every achievement regardless of disclosure state. Filters, native details, search, contact fallback, and analytics remain presentation behavior rather than CMS operations.

## Offline CMS files

[Contentful](../cms/contentful/README.md) and [Lemonade](../cms/lemonade/README.md) schema/export files derive from the same local content and configuration. Their adapters and round-trip checks preserve IDs, references, ordering, dates, paths, and professional facts.

These files do not connect the running site to a remote source, upload media, or publish entries. Lemonade's complete seed graph uses symbolic identities that must be mapped to destination entry UUIDs; its flat project/article files are separate guided draft-import inputs. Contentful's adapter consumes localized export snapshots. A live delivery adapter must normalize responses and resolve references before domain validation.

## Connecting a CMS

1. Implement repository interfaces under `src/infrastructure/content/`. Fetch on the server, keep credentials in private runtime configuration, and map vendor IDs, references, dates, media, and rich text into domain models.
2. Validate external data at that boundary. Preserve stable IDs, source order, slugs, date precision, pending qualifications, and original destinations. Return empty collections for genuine empty results and propagate source failures.
3. Sanitize/allowlist remotely editable article HTML, or map rich text through a suitable renderer. Current article HTML is trusted local authored content.
4. Inject the repositories at `src/server/utils/portfolio.ts`. Repositories can be replaced independently while query policies, APIs, wrappers, and pages keep their contracts.
5. Generate downloads from the same published resume snapshot. Choose caching, publication/preview policy, and static rebuild triggers in the server/publication layer. Run unit/content checks, a production build, site checks, and static generation before switching sources.

## Runtime configuration and analytics

No remote CMS is connected. Private CMS credentials belong in server runtime configuration. `NUXT_PUBLIC_SITE_URL` controls canonical and social-preview URLs at build time.

[PostHog](../src/plugins/analytics.client.ts) is optional and client-only, configured by `NUXT_PUBLIC_POSTHOG_PROJECT_TOKEN` and `NUXT_PUBLIC_POSTHOG_HOST`. Event calls wait for the shared dynamic import; rendering does not wait for analytics. SSR has no analytics provider. Analytics configuration does not change content repository access.
