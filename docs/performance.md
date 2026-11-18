# Portfolio performance

## Current catalog and screenshot refresh — November 18, 2026

The catalog now contains eleven projects. Application queries keep Booqself first and Lemonade CMS second before slicing the homepage or applying UI filters; Isobar Studio is the third featured project. The new Astro/Elixir filters preserve ordinary matching and history behavior. The underlying peach layout and motion systems are unchanged.

Eight projects now use fresh public captures or the official Lemonade Studio screenshot. Three inactive demos retain genuine original UI sources. The deterministic Pillow pipeline prefers capture originals, keeps complete content on a 16:10 canvas, avoids upscaling source pixels and produces 44 WebP files below 100 KB each (largest 56,098 bytes). This is an asset-size observation, not an LCP or network-performance claim. Sources and provenance are recorded in [asset-provenance.md](asset-provenance.md) and `public/img/sources/manifest.json`.

Current evidence is under `.impeccable/review/project-refresh/`: 53 unit tests and 17 production-site tests passed; lint, typecheck, production build and static generation of 26 routes passed. Both offline CMS exports were regenerated: seven Lemonade models/28 entries and thirteen Contentful types/110 entries. Of the 81 baseline protected files, 44 project-data/CMS-project/derived-image changes were authorized, 37 remain unchanged and no unexpected change was found. Original GIF/PNG media, resume facts/downloads, articles and CMS adapters remain unchanged.

Production browser checks at 1440×900 and 375×812 found eleven projects, the requested leading order, loaded previews and no horizontal overflow. Elixir settled to Lemonade CMS alone; Astro settled to Isobar Studio alone. Lemonade's expanded screenshot and Escape focus return worked with the existing cursor and page motion. Six neutral final captures were inspected; the additional full-page keyboard capture is excluded from neutral layout references because its focused skip link appears over the tiled capture. A fresh independent review inspected all six neutral captures and approved this scoped result; see `.impeccable/review/project-refresh/finish-review.md`. Physical-phone validation and deployment remain separate.

## Current navigation and scroll additions — November 18, 2026

The peach layout, source content, CMS contracts and prior project/cursor/sidebar interactions remain intact. Nuxt page transitions animate the page root only: 100ms exit opacity, 180ms entry opacity and a 6px settle. Articles use opacity alone to preserve the fixed progress bar. The path-only page key keeps same-path filters outside the page transition. CSS disables smooth scroll restoration while the route transition is active; same-page anchor scrolling retains its existing behavior.

Selected below-fold content receives a one-shot 8px translation over 380ms. IntersectionObserver handles entry, a WeakSet prevents replay, and at most three gallery targets are selected. Initial/above-viewport content is skipped; nothing starts hidden. Independent `translate` leaves project hover opacity and filter FLIP transforms untouched. Keyboard focus, reduced motion, hidden state and navigation settle pending motion. Project sibling emphasis uses CSS opacity over 160ms, keyboard priority and fine-pointer hover gating, with no JavaScript hover state or added dependency.

Current verification is under `.impeccable/review/peach-page-motion/`: lint/typecheck exited 0; 50/50 unit tests and 17/17 production-site tests passed; build and static generation of 26 routes passed; all 81 protected hashes match; whitespace checks passed. Browser checks covered actual 375×812, 768×1024, 1024×768, 1440×900 and 844×390 home/project layouts without horizontal overflow. Native pointer and keyboard checks confirmed the 1/0.5 project opacity states, preview/Escape compatibility and focus precedence. Scroll checks observed `0px 8px` translation, return to `none`, and no replay; article adjacent navigation and Back restored 880px with the progress bar at top 0. Nine final captures were inspected; a fresh independent review approved the scoped result and confirmed all protected hashes. Its verdict is recorded in `.impeccable/review/peach-page-motion/finish-review.md`.

The browser viewport override initially targeted an accidentally opened project tab; those size readings were rejected, the tab was closed and final responsive checks used asserted dimensions. The once-run static detector returned one retained-Inter warning and eleven pre-existing radius/type advisories, without a clean claim. Physical-phone gestures, OS-level reduced-motion emulation, frame-time traces, fresh bundle measurements and deployment were not performed. Reduced-motion, missing API, cancellation, focus and cleanup have actual-composable unit coverage. Earlier evidence below belongs to its named revision.

## Current peach interactions — November 18, 2026

The approved project previews, contextual cursor and sidebar feedback preserve the original peach layout and responsive columns. Each of the three compact homepage project cards keeps its server-rendered thumbnail as an external link; a hydrated-only Preview button opens one screenshot at a time. Full screenshots load on demand with a cached thumbnail placeholder. Titles and Visit links retain real destinations; Close and Escape restore opener focus. `align-self: start` prevents the introduction/sidebar from shifting when the right column expands.

The preview uses Web Animations API transitions lasting `300ms` open and `200ms` close with `cubic-bezier(.22, 1, .36, 1)`. Its deliberate, bounded height tween keeps content in flow; this is not a transform-only animation or a measured frame-rate claim. A revision guard interrupts earlier requests, and resize, hidden state, reduced motion and unmount settle the transition. The traveling panel ignores pointer events so repeated toggles remain reachable.

The native cursor remains visible beneath a decorative, clamped hint. Fine-pointer events schedule one animation frame with no idle loop; reduced-motion, coarse and no-hover input disable enhancement. External DOM mutations refresh hints under a stationary pointer, excluding the cursor's own mutations. Sidebar feedback uses a `200ms` rust underline and `140ms` label/arrow shifts (`2px`/`3px`), prioritizes keyboard focus and does not delay navigation. These are implementation facts, not device-performance measurements.

## Current interaction evidence

Local evidence is under ignored `.impeccable/review/peach-interactions/`. ESLint and typecheck exited 0; 34/34 unit tests passed, including nine motion tests exercising the real composable and reduced-motion behavior; the production build, 17/17 production-site tests and static generation of 26 routes passed; all 81 protected hashes remain unchanged; `git diff --check` passed. Seven `final-*.jpg` screenshots were opened for inspection; a fresh independent review approved this scoped change after inspecting all seven captures and comparing the closed desktop with the restoration baseline. See `.impeccable/review/peach-interactions/finish-review.md`.

Development-browser checks at 1440×900, 375×812, 768×1024, 1024×768 and 844×390 found no horizontal overflow. Checks exercised one-open behavior, Close/Escape focus restoration, keyboard indication, stationary-pointer hints on open/close, rapid reversal and resize while open. They do not establish physical-touch behavior, an OS reduced-motion preference or production performance.

Production-browser checks confirmed a rapid native double-click settles closed with zero panels or animations and correct focus; stationary Preview/Close preview hints; one-open/switch/Close/Escape behavior; and sidebar keyboard focus. The Next.js gallery filter settled at three projects and Back restored nine, counting after TransitionGroup leave classes cleared. The in-app browser at 1280×720 had no overflow and three Preview buttons on the light homepage; the local production preview uses port 4173. Chrome production checks captured no browser errors or warnings.

The detector ran once on five targets and returned eight colour/type advisories without a primary finding. Taste lint was invoked with `--help` but unexpectedly scanned 79 files, reporting eight failures and four warnings, mostly retained thin-rule/gradient rules plus pre-existing Tailwind and article-copy findings. The peach thin rules and gradient are user-approved; no clean result or rerun is claimed. Physical-device validation, performance traces, fresh bundle measurements, hosted Core Web Vitals and deployment remain unverified. Earlier evidence below applies only to its named revisions.

## Historical peach restoration — November 17, 2026

This section records the baseline before the November 18 interaction additions; its cursor description and checks are historical.

The original peach introduction/sidebar and compact-project layout replaces the fluid-letter proof. The current source uses ordinary document flow and readable HTML with locally bundled Inter Variable. Project images retain responsive local WebP variants and original PNG/GIF paths. Typed queries continue to reuse SSR payloads; server-only CMS composition remains unchanged.

`AtPointerGlow` follows fine-pointer input through direct transforms in one event-scheduled animation frame. The `200px` radial glow contracts to `20px` over links/buttons; it has no idle loop or per-move layout measurement. It pauses on hiding, blur and pointer leave, disables for reduced motion/coarse/no-hover input, and releases listeners on unmount. These describe source behavior, not measured device performance.

## Historical restoration evidence

Local evidence is under `.impeccable/review/warm-restore/`: ESLint and typecheck exited 0; 25/25 unit tests and 17/17 production-site tests passed; build and static generation of 26 routes completed. All 81 protected-file hashes match the pre-restoration snapshot. The command logs and `browser-checks.json` are retained alongside seven inspected `final-*.jpg` captures; the final dark desktop capture was recaptured after clearing native selection.

Browser checks covered all six public page types at 375×812, 768×1024 and 1024×768: each had one h1, five navigation links and no horizontal overflow. Additional checks covered 1440×900 desktop light/dark and the 512×834 light in-app browser. Native pointer positioning and glow contraction were exercised; source/CSS confirms the `200px` to `20px` sizes. The Next.js filter showed three projects and browser Back restored All; email copying announced success and resume expand-all worked. The local production preview uses port 4173.

The static detector ran once: one Inter overuse warning plus radius/type-ramp and gradient-colour advisories. Taste lint covered five targets and reported two thin-rule failures (sidebar links and article reading action), plus Inter and outlined-label warnings. Inter, thin link separators and bordered technology labels are intentional parts of the user-selected original layout; these reports are not clean style-lint results and no rerun is claimed.

A fresh independent review opened all seven final captures, found no material fixes and approved the scoped restoration. Its verdict is recorded in `.impeccable/review/warm-restore/finish-review.md`; this is not a new art-direction or physical-device performance approval. Reduced-motion/coarse-input disabling and hidden-state pausing were source-inspected, without OS preference emulation. Physical touch/device testing, performance traces, fresh bundle measurements, hosted Core Web Vitals and deployment remain unverified. Earlier assembly and fluid-letter evidence below applies only to those historical revisions.

## Measurement method

```sh
pnpm build
pnpm test:site
pnpm perf:bundle
pnpm generate
```

`perf:bundle` follows entry/modulepreload/static JavaScript imports from `.output/public/index.html`, counting each file once. It reports uncompressed bytes and per-file gzip level-9 estimates. Dynamic imports (including analytics), navigation prefetch, CSS, images and fonts are excluded. This is an eager-JavaScript graph measurement, not transfer size, Lighthouse or Core Web Vitals. Use fresh comparable output for any new figure.

## Historical fluid-letter evidence — superseded

The removed letter proof's local evidence is retained under `.impeccable/review/fluid-letters/` in `verification.json`, `browser-checks.json` and `final-*` screenshots. Full lint and typecheck exited 0; 44/44 unit tests, 17/17 production-site tests, the production build and generation of 26 routes passed. Its preservation audit recorded all 81 protected files unchanged.

Browser checks covered 375×812, 768×1024, 1024×768, 1440×900, 768×700 and 844×390, plus the then-current in-app browser at 512×834. No horizontal overflow was observed; controls fitted in enhanced layouts, while the short 390px-high viewport used ordinary static flow. Native pointer movement displaced headline glyphs by approximately 35–38px without creating a text selection. Keyboard Read text announced its status and cleared summary transforms. `final-desktop-forming.jpg` captures the corrected reading-order word prefix and constant-offset word entry.

Early unsettled captures were overwritten after waiting for the relevant condition; the retained `final-*` files are captures of that historical proof. `reference-cursor` is reference observation only. The fresh independent review reported no material blocker after opening twelve proof captures and the reference capture, confirming the four prior fixes and the crowding regression coverage. Its ship disposition covers this scoped motion proof only; it is not final art-direction approval or an exact match to the reference’s contour physics.

Reduced-motion behavior was inspected in source without OS preference emulation. No physical touch/device validation, performance trace, hosted Core Web Vitals or deployment was performed.

## Historical product-assembly evidence — superseded

The record below applies only to the removed assembly revision. It is retained for traceability and must not be reused as acceptance evidence for the peach restoration.

The historical assembly evidence packet is `.impeccable/review/product-assembly/` (local ignored review files):

- Lint, typecheck, 27/27 unit/content tests, 17/17 production-site tests, production build and generation of 26 routes passed. Individual command logs are retained in the packet.
- `bundle.json` reports **405,091 bytes** of eager JavaScript and a **142,613-byte gzip estimate**. Nitro's **6.34 MB** server output (**1.51 MB gzip**) is a separate artifact measurement.
- `browser-results.json` records home checks at 1440×900, 1280×720, 768×1024, 390×844, 375×812 and 812×375, plus fifteen combinations of Projects, Resume, Blog, Contact and one article at 1440×900, 390×844 and 768×1024. Each has one h1 and no horizontal overflow.
- Browser interaction evidence covers assembly/reversal, project selection, technology filters and Back, resume expand/collapse all, skill expansion, announced successful email copying and both themes. Final dark-theme captures include normal/copied contact controls and resume actions.
- `finish-review.md` first required four material fixes. `finish-verdict.md` confirms their resolution: six meaningful fragments at 1280×720, a complete short-landscape heading, readable dark primary controls and accurate roll-format documentation. Its ship verdict covers these four fixes only, not a whole-surface or award-level approval.
- That revision's preservation audit recorded 81/81 protected files unchanged; canonical content, original image/GIF/download paths and CMS files were outside its visual change.

The in-app viewport override initially failed to apply, so explicit responsive sizes were checked in CUA-controlled Chrome with actual dimensions asserted. Screenshot capture required a viewport reset and fresh navigation; superseded `round1-*` files are historical and excluded from the final review. A final ordinary in-app-browser handoff also showed one h1, no horizontal overflow and six fragments at 500×1183.

Reduced-motion logic was inspected in source and shares the browser-tested short-landscape static branch; the reduced-motion preference itself was not emulated. Clipboard failure fallback was unit-tested without forcing failure in the browser. No physical-phone trace, measured frame rate, hosted Core Web Vitals or deployment was performed. The standalone Taste browser inspector was not run because browser operations require CUA; equivalent rendered checks used CUA. Static Taste lint covered ten changed implementation targets with zero findings. The Impeccable detector ran once before documentation refresh and returned 84 old-design font/colour mismatches; it was not rerun or represented as a fresh post-documentation pass.

The [motion direction](portfolio-motion-direction.md) records the authored direction and correction scope. The [cleanup note](cleanup-2026-11-17.md) records historical removal scope; its older interface metrics are not current acceptance evidence.
