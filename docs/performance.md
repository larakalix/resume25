# Portfolio performance

## Current runtime

The site uses prerendered Nuxt pages, a 640px content container, locally bundled Geist, native controls, inline SVG icons, and committed responsive project images. Search loads project/article summaries from the existing read-only APIs when first opened; page results remain available if that lookup fails. Optional PostHog loads dynamically on the client.

Cursor and reading progress updates are scheduled from input/scroll events and release their listeners and pending frames on unmount. The cursor is disabled for reduced motion, coarse pointers, and no-hover input. These are source properties, not measurements of loading speed or frame rate.

## Measuring the JavaScript artifact

```sh
pnpm build
pnpm perf:bundle
```

[The report script](../scripts/client-bundle-report.mjs) starts with JavaScript script/modulepreload references in `.output/public/index.html`, follows static imports, and counts each reachable file once. It reports total bytes and the sum of each file's level-9 gzip size, plus the file list.

This measures the homepage's eager JavaScript graph. It excludes dynamic imports, navigation prefetch, CSS, fonts, and images; the gzip value is an estimate rather than an observed network transfer. It does not establish Core Web Vitals, loading time, memory use, or animation smoothness. Use the same build command and script when comparing changes, and profile the browser separately for runtime questions.

## Verification status

The cleaned source passed lint, typecheck, 25 unit tests, 18 production-site tests, production build, and static generation on December 9, 2026. The [cleanup report](cleanup.md) records preservation and browser checks; working logs are outside the source tree. The current eager homepage graph is 405,874 bytes (142,958 bytes summed gzip). These artifact sizes are not runtime performance measurements.

Keep static/unit checks, production-site checks, responsive browser interaction, physical devices, operating-system preferences, accessibility tools, performance traces, remote CMS integration, and deployment as separate evidence. Passing one category does not establish the others. No runtime performance result or production claim is recorded here.
