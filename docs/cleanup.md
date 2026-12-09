# Current-site cleanup — December 9, 2026

The working tree now contains the current Felix portfolio, its factual content, CMS preparation, media, and development tooling. Existing uncommitted work was preserved. No commit, push, deployment, or Git history rewrite was performed.

## Removed

- Approximately 300 MB of obsolete world/redesign captures, source backups, temporary design state, and demonstration assets.
- The two project-local Three.js/3D skill packages and their lock entries.
- Unused contact-form schema, wrapper/state types and exports, app configuration, Tailwind configuration, root server TypeScript configuration, and dead CSS selectors.
- Unused MDI and typography dependencies, icon bundle configuration, the unused Inter license and redundant Lummiq PNG.
- Historical documentation was replaced with current architecture and asset guidance.

Build outputs and caches remain ignored and regenerate normally. They are not alternate versions of the site.

## Preserved

All current public pages, current source content, project ordering, cursor/focus treatments, themes, search, filters, resume interactions, downloads, and analytics integration remain. The upright branding and North Carolina homepage line without a clock remain.

All 116 protected content, asset, CMS, and API source files match their pre-cleanup SHA-256 hashes. This includes project GIF URLs, canonical/responsive WebPs, image generation sources/provenance, CMS contracts and exports. Nuxt UI/Icon and Tailwind remain necessary build infrastructure; visible controls use native HTML and inline SVGs. Git history and local environment configuration remain intact.

## Verification

| Check | Result |
|---|---|
| Lint and typecheck | Passed |
| Unit tests | 25 passed |
| Production-site tests | 18 passed |
| Production build | Passed |
| Static generation | Passed; 26 routes generated |
| Frozen offline dependency install | Passed |
| Protected source/asset hashes | 116 unchanged |
| Render comparison | 24 matching records; no measured differences |
| Eager homepage JavaScript graph | 405,874 bytes; 142,958 bytes summed gzip |

The render comparison covers home, projects, blog, resume, contact and one article at 1280×720 and 375×812 in both themes. It compares type, colors, heading position, content dimensions, row counts and document width, with home/projects screenshots. No horizontal overflow was observed at those sizes. This is a layout/style comparison, not a pixel-perfect or performance claim.

Browser interaction checks confirmed search results, Cmd+K, Escape and focus restoration; project filtering and Back history; all seven resume disclosures; email-copy feedback; theme switching; and mobile menu navigation/closure. The local production preview is available at http://127.0.0.1:4176/.

Physical devices, full accessibility tooling, runtime performance profiling, remote CMS connections, and deployment were not part of this cleanup. Local evidence logs and comparison images are kept outside the source tree; the temporary current-site safety copy was removed after verification.
