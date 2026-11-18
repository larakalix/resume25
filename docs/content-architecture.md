# Content architecture

The current source is the existing portfolio snapshot. “Mock” describes the repository implementation; it does not mean invented professional content. Pages do not import CMS SDKs or concrete repositories.

## Dependency flow

`Vue pages → Nuxt query wrappers → Nitro APIs → application queries → repository interfaces ← validated local repositories`

| Layer | Responsibility |
| --- | --- |
| `src/domain/content/models.ts` | CMS-independent published models and page DTOs. No framework or validation-library dependencies. |
| `src/domain/content/repositories.ts` | Narrow profile, project, article, and resume repository interfaces. |
| `src/application/content/portfolio-queries.ts` | Home aggregation, project selection, publication ordering, and adjacent articles. Receives repository interfaces. |
| `src/infrastructure/content/mock-repositories.ts` | Validates the original local projects, articles, and resume; returns detached values and metadata-only article listings. |
| `src/server/utils/portfolio.ts` | Server composition root: constructs repositories and application queries. This is the source replacement point. |
| `src/server/api/portfolio/` | Read-only home, profile, projects, article-list, article-detail, and resume endpoints. Missing articles return 404; source errors propagate. |
| `src/composables/use-portfolio-query.ts`, `use-post.ts` | SSR-aware `useAsyncData` wrappers with stable keys, explicit JSON decoding, and hydration payload reuse. |

Pages receive data, pending/error state, and refresh actions through the Nuxt wrappers. The home DTO contains the profile, first three projects, role summaries for every role, first two articles in newest-first order, and skill groups. The homepage chooses its three visible recent roles from those summaries. Home and list DTOs exclude full achievements and article bodies; resume and article detail requests carry the complete records.

The homepage's decorative Canvas 2D letter trail is a presentation concern. It adds no content fields, repository operations, or external requests.

## Source and publication contracts

- `src/data/projects.ts` and `src/data/posts.ts` retain canonical IDs, destinations, preview/demo paths, slugs, article HTML, and publication dates.
- `src/content/resume.json` is validated by `src/data/resume.ts` and the retained resume schema. Month dates remain `YYYY-MM`; only a current role has a null end date. Education status, ordered achievements, and all other supplied facts remain explicit.
- `src/config/create-content-config.ts` owns shared navigation, page copy, contact links, and SEO templates. It is unchanged by the visual rebuild.
- `scripts/prepare-resume.mjs` derives the text resume and committed lightweight summaries before development, build, and generation. Edit canonical sources, then regenerate. The source PDF is replaced separately when its original document changes.

Both build modes prerender the public pages, article routes, and read-only mock API snapshots. Explicit JSON decoding supports static refresh and navigation without a running Nuxt server. Static publication requires a rebuild when content changes. Resume print styles include every achievement regardless of expanded state. Filters, disclosures, contact fallback, and retained analytics calls remain UI behavior rather than CMS concerns.

## Offline CMS files

[Contentful](../cms/contentful/README.md) and [Lemonade](../cms/lemonade/README.md) schema/export preparation remains unchanged. Both derive from the same local content and shared configuration. Their existing adapters and round-trip checks preserve IDs, references, ordering, dates, paths, and professional facts.

These files do not connect the running site to a remote source, upload media, or publish entries. Lemonade's complete seed graph uses symbolic migration identities that must be mapped to real destination entry UUIDs. Its flat project/article files are separate guided draft-import inputs. Contentful's adapter consumes localized export snapshots; a live delivery adapter must normalize delivery responses and resolve references before domain validation.

## Connecting a CMS later

1. Implement the repository interfaces under `src/infrastructure/content/`. Fetch on the server, keep credentials in private runtime config, and map vendor IDs, references, dates, media, and rich text into the domain models.
2. Validate external data at that boundary with the retained schemas. Preserve stable IDs, source order, existing slugs, date precision, pending qualifications, and original destinations. Return empty collections only for genuine empty results; propagate source failures.
3. Sanitize/allowlist remotely editable HTML before returning article content, or deliberately map rich text through a suitable renderer. Current article HTML is trusted local authored content.
4. Inject the new repositories at `src/server/utils/portfolio.ts`. Repositories may be replaced independently; query policies, APIs, Nuxt wrappers, and pages keep the same contracts.
5. Generate downloads from the same published resume snapshot. Choose caching, publication/preview policy, and static rebuild triggers in the server/publication layer. Run unit/content checks, a production build, site checks, and static generation before switching sources.

No external CMS connection or deployment is part of this rebuild.
