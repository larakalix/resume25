# Lemonade content setup

The portfolio includes a server-side published-content integration using `@lemonadecms/client` 0.2.4. It shares the same generic models and validation as the default local source. No remote workspace has been connected, imported, or published for this change. The steps below are for the user to complete with their own workspace and environment-scoped published-delivery key.

**Models already created? Import [entries.json](entries.json).** It contains the full current portfolio as 28 linked drafts in Lemonade's native `lemonade-entries` v1 format. See the [entry import steps](#import-content-into-existing-models) below.

## Seven models

[model-template.json](model-template.json) is the native `lemonade-model-template` version 1 schema envelope containing all seven models and their dependencies. The individual [content-types](content-types/) files are raw definitions for inspection/manual setup, not standalone template envelopes.

| Key | Kind | Content |
| --- | --- | --- |
| `profile` | Singleton | Name, headline, summary, contact/location facts and embedded links |
| `project` | Collection | Source `content_id`, description, image/demo paths, URL, tags and ordering |
| `article` | Collection | Source `content_id`, slug, excerpt, authored HTML, publication date, tags and optional image |
| `experience` | Collection | Source role ID, company, role, location, months, achievements and technologies |
| `page` | Collection | Page key, title, subtitle, description, action and SEO metadata |
| `resume` | Singleton | Profile/experience references, skills, qualifications, languages and download paths |
| `site_settings` | Singleton | Site title, navigation/social/contact links, ordered page/project/article references and resume reference |

Embedded `portfolio_link`, `portfolio_achievement`, `portfolio_skill_group`, `portfolio_education`, `portfolio_certification`, `portfolio_language`, `portfolio_action`, and `portfolio_seo` definitions are included inside these models; they are not additional top-level models.

## Setup, import, publish, check

1. **Choose the workspace and environment.** Keep `NUXT_CONTENT_PROVIDER=local` while preparing content. Open the local `.env`, or copy [.env.example](../../.env.example) if it does not exist. Fill credentials locally or in the deployment environment; keep `.env` uncommitted.

2. **Create the seven models.** In Lemonade, open **Content types → Your model templates** and import [model-template.json](model-template.json), review the create-only changes, then apply them. If the destination does not offer template import, create the definitions from [content-types](content-types/). Resolve existing model-key conflicts in the CMS rather than treating this file as an overwrite operation.

3. **Import the current content.** Open **Environments → Import & export**, select the intended environment, and upload [entries.json](entries.json). Choose **Preview import**, review the proposed 28 drafts, and confirm with the environment key. Lemonade resolves file-local references to destination-generated entry UUIDs. The file uses your existing model keys; it contains no model definitions or credentials. Details and alternative formats are below.

4. **Wire and publish the complete graph.** `resume` references the profile and ordered experience; `site_settings` references that resume plus ordered pages, projects and articles. Publish every referenced entry in the intended environment, including the root `site_settings`. A published root with draft/missing or wrong-model references fails delivery validation. Exactly one published root is used by default; provide its explicit UUID when root selection is needed. Keep referenced asset/download URLs available separately.

5. **Create a published-delivery key.** Give the key read access to all seven model keys in the intended workspace/environment. The workspace UUID is `NUXT_LEMONADE_PROJECT_ID`; the key is `NUXT_LEMONADE_PUBLIC_KEY`. The key scope selects the environment. `NUXT_LEMONADE_LOCALE` is optional; empty uses the workspace default. `NUXT_LEMONADE_ROOT_ENTRY_ID` is an optional published root entry UUID, not a seed key or `content_id`.

6. **Select Lemonade and read-check it.** Set `NUXT_CONTENT_PROVIDER=lemonade`, then run `pnpm cms:check`. Confirm the output identifies provider `lemonade` and the expected page/project/article/role counts. With provider `local`, that command checks local content only. The command is read-only: it does not create models/entries, import data, publish content, or upload media. Configuration/validation/fetch errors are surfaced; there is no silent local-data fallback.

7. **Build and deploy the publication.** Restart `pnpm dev` after environment changes, then use `pnpm build` or `pnpm generate` for the intended deployment. Article and article-API routes come from the selected published source. Rebuild/generate and redeploy after CMS publication or provider/credential changes. A successful read-check alone does not establish a successful build, browser behavior, or deployment.

## Environment settings

| Variable | Meaning |
| --- | --- |
| `NUXT_CONTENT_PROVIDER` | `local` by default; `lemonade` enables published delivery |
| `NUXT_LEMONADE_PROJECT_ID` | Workspace UUID |
| `NUXT_LEMONADE_PUBLIC_KEY` | Published-delivery key with all seven model permissions |
| `NUXT_LEMONADE_LOCALE` | Optional locale; empty uses workspace default |
| `NUXT_LEMONADE_ROOT_ENTRY_ID` | Optional `site_settings` UUID; required to disambiguate published roots |
| `NUXT_LEMONADE_CACHE_TTL_SECONDS` | Integer 0–3600, default 60; zero disables completed-snapshot reuse |

All Lemonade settings stay in private server runtime configuration. The ordinary delivery-client export uses the fixed `https://api.lemonadecms.com` endpoint. Environment selection comes from the key rather than a base-URL/environment SDK option. No preview or management client is used. Provider failures become generic 503 errors at the portfolio API boundary; credentials and vendor errors are not sent to the browser.

Concurrent reads share one validated snapshot load. The cache controls server reads; it does not update static or prerendered pages automatically. A failed refresh is surfaced instead of serving expired/local data. The loader requests all seven published collections with a bounded 1,000-entry budget per model, then includes only the selected root's reference graph.

## Import content into existing models

Use **[entries.json](entries.json)** in **Environments → Import & export**, rather than the per-collection **Import drafts** screen. It contains:

| Existing model key | Drafts |
| --- | ---: |
| `profile` | 1 |
| `project` | 11 |
| `article` | 3 |
| `experience` | 7 |
| `page` | 4 |
| `resume` | 1 |
| `site_settings` | 1 |

1. Select the workspace and environment containing the seven models from [model-template.json](model-template.json). Import requires **Export and import content** access.
2. Upload `entries.json`, choose **Preview import**, and check the field validation, linked records and draft count. The file is below the native 100-entry / 2 MiB limits.
3. Confirm the reviewed import with the target environment key. The CMS creates private drafts, including embedded achievements, skills, qualifications, languages, links and page metadata. It assigns real entry UUIDs and connects the resume and site settings automatically.
4. Review the drafts and publish dependencies before their parents: profile, projects, articles, experience and pages; then resume; then site settings. Keep Booqself and Lemonade CMS first in the site's ordered project references.
5. Configure `.env` as described above and run `pnpm cms:check` with provider `lemonade` to verify published delivery. Importing the JSON alone does not switch the website's provider.

For example, the resume's `profile` value is `"profile:main"`, and its ordered `experience` values are `"experience:apply-digital"` and the remaining role IDs. These address rows in the same file; they are not destination UUIDs and need no manual replacement for this native import. Ordinary `content_id` values, component UUIDs, facts, dates, source HTML and existing public paths are preserved.

Keep the exact uploaded file for retries: the CMS reuses identities for an identical entry file. Editing the file represents a new import batch and may create additional entries. If matching entries already exist from manual creation or another import, resolve them in Preview before applying another batch. The source CMS contract was checked locally; acceptance against your hosted environment happens in its Preview step.

## Native guided draft imports

[draft-import/project.json](draft-import/project.json) and [draft-import/article.json](draft-import/article.json) are flat field-value arrays for Lemonade's guided **Import drafts** flow. Map source columns to matching field keys. `content_id` is unique and can be selected explicitly for update/upsert matching. Imported entries remain drafts until separately published.

These files fit the guided importer's 100-row / 2 MiB limits. Tags are multiple-choice arrays; `content_html` is long text. Image/demo fields hold ordinary public paths, not CMS media objects. The guided importer is not a complete graph/singleton/component migration tool.

## Portable complete seed graph

[seed-content.json](seed-content.json) preserves the full local publication in the migration-only `resume25-lemonade-seed` v1 format. [content](content/) groups the same records by model. These are not native bulk-entry upload envelopes.

- `seed_key`, such as `experience:apply-digital`, is a deterministic migration identity, not a CMS entry UUID.
- `{ "$ref": "profile:main" }` is symbolic. After creating destination entries, map every seed key to its returned UUID and replace each symbolic reference with that UUID.
- Embedded values use `{ "id": "<uuid>", "type": "<component-key>", "fields": { ... } }`; their deterministic IDs identify embedded instances, not database entries.
- Prefer the native [entries.json](entries.json) export for importing component-bearing and singleton entries together. Manual or custom migrations using this seed format must resolve references themselves. No remote writes are performed by the portfolio export command.
- Preserve source ordering in references/arrays and `sort_order` fields. Delivery follows the selected root; unreferenced workspace entries are not automatically added to the portfolio.

## Content and asset contracts

Resume months stay `YYYY-MM` text; null end dates denote genuinely current roles. Preserve qualification status and achievement order. Article publication dates retain their full day. Page subtitles include the homepage lead; the site payload supplies page copy, profile, navigation and shared settings to Nuxt.

Remote `content_html` is normalized and sanitized with the server-side `sanitize-html` 2.18.2 integration before rendering. Safe editorial markup is allowlisted; scripting, unsafe attributes and embeds are removed. Source HTML in offline files remains authored content rather than a rich-text object.

Image/demo/PDF/text fields preserve local or HTTPS paths as text; they are not upload IDs. Keep source images, demo URLs and downloads publicly available. Preparation generates a text resume only for a local `.txt` path inside `public/`; external text URLs remain external. PDF upload/replacement is manual and separate. Source download URLs remain authoritative.

Choice lists are generated from the bundled values. Add allowed options in the models when introducing new tags, technologies, or skills. API fields are snake_case and normalize into the generic published TypeScript models.

## Regenerating local migration files

```sh
pnpm content:export:lemonade
```

This reads the bundled project/article/resume sources and shared configuration factory, performs a source round-trip assertion, and writes deterministic native `entries.json`, template, seed, per-model and guided-import files. It does not export the selected remote provider or write to a remote CMS. Edit local sources and regenerate these files together when changing the bundled starter data.

Integration checks and remote publication are separate evidence. No successful remote delivery, model import, publication, or deployment is claimed by these setup instructions.
