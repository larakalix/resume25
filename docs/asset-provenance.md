# Asset provenance

## Identity and typography

The site follows the user-selected [Felix reference](https://felix-nextjs-template-liard.vercel.app/). The upright IL header mark, project symbols, and interface icons are original SVG paths in [FxHeader](../src/components/felix/fx-header.vue) and [FxIcon](../src/components/felix/fx-icon.vue). The upright footer wordmark uses ordinary system Georgia typography. The [SVG favicon](../public/favicon.svg), raster favicon, and social preview are portfolio assets.

Geist Variable 5.3.1 is self-hosted from `@fontsource-variable/geist` under its [SIL OFL license](../public/fonts/geist-OFL.txt). No external font service is required.

The [portrait](../public/ivan-lara-portrait.webp) is a 192px-wide WebP derivative of Ivan's supplied photograph. Its [provenance sidecar](../public/ivan-lara-portrait.webp.json) records the source filename, optimization, and absence of generated content or facial alterations. The circular display crop is CSS.

## Project imagery

[The source manifest](../public/img/sources/manifest.json) records capture dates, exact URLs, dimensions, and SHA-256 hashes. Eight projects use dedicated captures: Booqself, Lemonade CMS, Isobar Studio, the website builder, Nuxt UI Kit, Lummiq, Gamer shop, and Task App DnD. Lemonade's source is its official Studio editor screenshot with demonstration content; the others are browser captures. Source files remain beside the manifest.

InfoJobs and Blog with DatoCMS derive their previews from the retained project GIFs. Mweeter uses its full-resolution PNG. The project catalog's original GIF demo URLs remain public content. Canonical WebP paths support project APIs and CMS exports; responsive variants support the current image provider.

## Regenerating previews

Install Pillow, then run:

```sh
python3 scripts/prepare-images.py
```

[The script](../scripts/prepare-images.py) selects dedicated captures first, using GIF/PNG sources where no dedicated capture exists. It contains the complete image on a neutral 16:10 canvas, reduces source pixels without enlarging them, and writes 320/640/960 filename variants plus a canonical WebP. Small inputs can therefore produce files narrower than their filename suffix. Each encoded output is kept below 100,000 bytes. Originals are not overwritten.

[The local Nuxt Image provider](../src/providers/portfolio.ts) selects these committed variants without an image-transformation server. Commit the source/provenance changes and regenerated outputs together when replacing project imagery.

## Resume downloads

The [PDF](../public/ivan-lara-resume.pdf) is the supplied source document. The [text download](../public/ivan-lara-resume.txt) is generated from the validated [resume JSON](../src/content/resume.json) before development, build, and static generation. Replace the PDF separately when its source document changes. The resume page also includes every achievement in print output.
