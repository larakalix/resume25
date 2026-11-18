# Asset provenance

## Project previews and downloads — November 18, 2026

The catalog contains eleven projects. Booqself and Lemonade CMS lead both query results and the homepage, followed by Isobar Studio. New descriptions and technology tags come from the corresponding local project READMEs and dependency manifests. Original destinations, GIF/PNG demo files, articles and resume downloads remain intact.

Eight previews now use fresh public-site captures or an official product screenshot: Booqself, Lemonade CMS, Isobar Studio, the website builder, Nuxt UI Kit, Lummiq, Gamer shop and Task App DnD. The browser captures are 1440×900 without browser chrome. Lemonade uses the unmodified 1440×1080 Studio editor image supplied on its public website, showing demonstration content. Sources and exact URLs are recorded in [`public/img/sources/manifest.json`](../public/img/sources/manifest.json); capture originals are retained alongside it.

InfoJobs and Blog with DatoCMS retain genuine UI frames from their original GIFs because their repository-declared demos return `DEPLOYMENT_NOT_FOUND` and the repositories provide no higher-resolution UI screenshots. Mweeter retains its original 1431×939 PNG, verified identical to the screenshot linked in the public repository README. No repository code-page thumbnails or fabricated application views substitute for these projects.

[`scripts/prepare-images.py`](../scripts/prepare-images.py) prefers dedicated capture sources over legacy GIF/PNG files, contains the complete image on a neutral 16:10 canvas, and writes responsive 320/640/960 filename variants plus the canonical WebP. Source pixels are never enlarged; low-resolution legacy variants therefore have smaller natural dimensions than their width-suffixed filenames. Encoded outputs stay below 100 KB. Sources are not modified, and Nuxt's static image provider continues to work without a transformation service.

Offline Contentful and Lemonade exports are regenerated from the canonical project array; their schemas and adapters are unchanged. No remote CMS writes or deployment were performed. No stock or AI-generated project imagery was used.

## Portfolio identity and typography

The original peach layout is restored from `1b1fb5c` and adapted to the current content architecture. Inter Variable is self-hosted from `@fontsource-variable/inter` 5.3.0 under SIL OFL 1.1. Its unmodified license is delivered at [inter-OFL.txt](../public/fonts/inter-OFL.txt). Nuxt bundles the font locally; visitors do not request a remote font service.

`public/favicon.svg` is an original geometric IL monogram. The existing raster favicon and source-backed social preview remain compatible fallbacks. The decorative radial pointer glow adapts the original cursor behavior through event-scheduled transforms; no animation library is added.

## Superseded proofs and retired assets

The fluid-letter components, spring utility and Epilogue package/license have been removed. Their local backups and prior records are under ignored `.impeccable/review/warm-restore/before/`; assembly and letter proof evidence elsewhere in `.impeccable/review/` remains historical. Prior Moxen observations informed those proofs only; no reference code, imagery, logo or font was incorporated.

The retired 3D worlds, model libraries, original scene source files and their preparation pipelines remain removed. Earlier 81-file preservation audits apply to their recorded revisions; they are not fresh verification of this restoration. [Performance evidence boundaries](performance.md).
