# Current-site cleanup — December 10, 2026

This pass keeps the current portfolio and the installed Lemonade CMS integration. Prior uncommitted work was preserved; no commit, push, deployment, environment edit, or Git history rewrite was performed.

## Removed

- The unused Contentful adapter, schema, type definitions, export command, generated export, documentation, and tests specific to that retired integration.
- Generated article and recent-experience summary files, plus the preparation code that wrote them. Pages already obtain these summaries from the shared query layer.
- Redundant page, resume, and article type wrappers. Consumers now import the provider-neutral domain contracts directly.
- Unused configuration type exports and the Lemonade compatibility re-export.

The bundled content repository is now named `local-repositories.ts` rather than `mock-repositories.ts`, with matching imports and tests. The remaining profile-generation test is named `bootstrap-profile.test.mjs`. Documentation and package scripts describe the current local/Lemonade workflow.

## Preserved

All 23 Vue/CSS files match their pre-cleanup hashes, including the cursor glow, navbar without cursor tooltips, introduction icons, project previews, list focus states, themes, and page layout.

The complete site, home, profile, projects, articles, article-detail/adjacency, and resume query outputs exactly match the pre-cleanup snapshot. All 95 retained protected content/media/CMS/environment files match their pre-cleanup hashes. The article source changed only its type import and annotation; its full published output is unchanged.

Original GIF/demo URLs, source captures, responsive WebPs, portrait, downloads, favicons, social preview, licenses, all seven Lemonade models and their exports, and the private `.env` remain. Nuxt Image/UI/Icon, Tailwind, the SDK, sanitization, and analytics dependencies remain in use. Current build outputs and dependencies stay ignored and can be regenerated.

## Verification

| Check | Result |
| --- | --- |
| Lint and typecheck | Passed |
| Remaining unit tests | 38 passed |
| Production-site tests | 19 passed |
| Production build | Passed |
| Static generation | Passed; 27 routes generated |
| Lemonade offline export | Seven models and 28 entries; round trip passed |
| Content/API snapshot comparison | Exact match |
| Retained protected file hashes | 95 unchanged |
| Vue/CSS hashes | 23 unchanged |
| Maintained documentation links | Resolve |

Tests that exercised the removed Contentful integration and unused generated files were removed with those features. Current query, resume, Lemonade, caching, validation, interaction utility, and production-site coverage remains.

The content read-check used the local provider. A live Lemonade workspace connection, browser interaction reruns, physical devices, full accessibility tooling, runtime performance profiling, and deployment were not part of this pass. The earlier browser checks are separate evidence; this cleanup preserves the exact UI source. Safety snapshots and working logs are outside the repository.
