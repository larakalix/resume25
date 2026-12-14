# Resume content model

`resume.json` is the CMS-ready singleton document for `/resume`. It is portable JSON rather than a dependency on a particular CMS vendor. No remote CMS or editing dashboard is connected yet.

- `profile`: name, headline, summary, contact fields, links, location and relocation preference.
- `experience`: ordered roles with stable IDs, employer, title, location, remote flag, monthly dates, technologies and achievement blocks. `featured: true` shows a block immediately; remaining blocks expand on the website and always appear in print/text exports.
- `skillGroups`, `education`, `certifications`, `languages`: structured, repeatable entries. Education `status` preserves incomplete qualifications.
- `downloads`: safe same-origin paths or HTTPS URLs for the PDF and text version.
- `schemaVersion`: versioned contract; `sourceDocument`: provenance filename.

Dates use `YYYY-MM`; only a genuinely current role should have `endDate: null`. Array order controls display order. IDs must be unique within each collection. All source achievement text is preserved from `RS_IL2026.pdf`; the profile is condensed for the web. The original PDF is published unchanged in `public/ivan-lara-resume.pdf`.

Edit this file when using the local provider, then build or generate. `src/data/resume.ts` validates it with the Valibot schema in `src/schemas/resume-schema.ts`; invalid content fails the build. Shared types live in `src/domain/content/models.ts`. The installed Lemonade adapter maps published CMS records to the same contract and validation. See the [content architecture](../../docs/content-architecture.md) and [Lemonade setup guide](../../cms/lemonade/README.md). A local text download is regenerated before builds and static generation; HTTPS downloads remain external. Replace the PDF separately when the original document changes.


### Lightweight browser content

`pnpm dev`, `pnpm build`, and `pnpm generate` regenerate only `src/data/generated/profile.json` from the selected validated source for the error shell. Edit the source content rather than this derived file. The site plugin and query DTOs supply normal page content, article summaries, and experience summaries. Full achievements and article bodies stay with their detail pages; production-site checks verify that they are absent from eager homepage JavaScript. CMS publications require rebuilding and redeploying prerendered pages.

Run `pnpm perf:bundle` after a production build to report the homepage's eager JavaScript dependency graph. It excludes dynamic analytics imports, navigation prefetch, CSS, images, and fonts; its gzip estimate uses level 9 and is not a measured network transfer or Core Web Vitals score.
