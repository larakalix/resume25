# Portfolio motion direction

## Page, scroll and project emphasis — November 18, 2026

This addition keeps the peach layout and the project previews, contextual cursor and sidebar motion below. The focal interaction remains the inline project preview. Page navigation adds continuity: a 100ms outgoing fade and 180ms incoming fade with a 6px settle, using the existing editorial ease. The header and footer remain in the shared layout. Article pages fade without translating, keeping the fixed reading-progress bar attached to the viewport. Native [Nuxt page transitions](https://nuxt.com/docs/4.x/getting-started/transitions) preserve the existing path-only page key, so technology filters do not replay the page entrance.

Scroll accents are selective and visible by default: the homepage project collection when it starts below the fold, up to three below-fold gallery cards, and the second/third writing cards. Each receives one 8px translation over 380ms, without changing hover opacity or filter transforms. Initial-viewport content and history-restored content stay still. Focus, navigation, reduced motion and hiding cancel travel; observers and listeners are released. Route scroll restoration is immediate while the page transition is active; same-page anchor behavior remains unchanged.

Hovering a project on home or Projects keeps it at full opacity and softens its siblings to 0.5 over 160ms. Keyboard focus has priority over pointer hover. The hover effect requires a fine pointer, and all project actions stay available. The state is derived from the current collection DOM, so filtering cannot leave a stale selected ID.

Local verification: 50 unit tests, including 16 new scroll-lifecycle cases and nine existing preview cases, plus 17 production-site tests passed. Lint, typecheck, build, generation of 26 routes and all 81 protected hashes passed. Browser checks observed page transition classes, one-shot translation and no replay, focus/hover precedence, preview/Escape behavior, filtering, and article Back restoration at 880px with reading progress at viewport top. Home and Projects fit actual 375, 768, 1024 and 1440px widths plus 844×390 landscape. Nine final captures were opened; a fresh independent review approved this scoped change after inspecting every capture and confirming the protected hashes. Evidence: `.impeccable/review/peach-page-motion/`.

The static detector ran once on five targets: one warning about the retained Inter font plus eleven existing radius/type advisories. These do not change the user-approved visual direction, and the detector is not represented as clean. Physical-phone touch, OS reduced-motion emulation, frame-time traces and deployment remain unverified. Reduced-motion and unavailable-browser-API fallbacks have focused unit evidence.

---

## Current peach interactions — November 18, 2026

The approved addition keeps the original peach introduction/sidebar and responsive project columns. Three compact homepage project cards gain an inline screenshot preview; `align-self: start` keeps the introduction/sidebar stationary as a project expands. The thumbnail remains a real external link in server-rendered HTML. After hydration, a separate Preview button opens one project at a time, loading its full screenshot on demand and keeping a cached thumbnail placeholder. The title and Visit link retain the real project URL. Close and Escape return focus to the opener.

Preview motion uses a bounded height tween so surrounding content stays in document flow, with an image transition from the thumbnail. Opening takes `300ms` and closing `200ms`, using `cubic-bezier(.22, 1, .36, 1)`. The latest request interrupts the previous revision; resize, hidden state, reduced motion and unmount settle the transition. The traveling visual panel has no pointer events, so it cannot intercept a rapid second toggle.

The glow decorates the native cursor with clamped Preview, Close preview and Open hints. It runs only for fine, hover-capable pointers without reduced motion, schedules updates from events through one animation frame and has no idle loop. DOM changes refresh a stationary pointer's hint while excluding the cursor's own mutations. Sidebar links use a thin rust underline over `200ms`, a `2px` label shift and `3px` arrow shift over `140ms`; keyboard focus takes priority and navigation remains immediate.

### Current interaction evidence

Lint and typecheck exited 0; 34/34 unit tests passed, including nine motion tests; the production build, 17/17 production-site tests and static generation of 26 routes passed; all 81 protected files remain unchanged; `git diff --check` passed. Development-browser checks at 1440×900, 375×812, 768×1024, 1024×768 and 844×390 found no horizontal overflow and exercised one-open behavior, Close/Escape focus restoration, the keyboard indicator, stationary-pointer hints, rapid reversal and resizing while open.

Production-browser checks confirmed rapid native double-click settles closed with no remaining panel or animation and correct focus, stationary Preview/Close preview hints, switching between projects, Close/Escape and sidebar keyboard focus. The Next.js filter settled at three projects and Back restored nine after leaving transitions completed. The 1280×720 in-app view had no overflow and three Preview buttons. Chrome production checks captured no errors or warnings; seven final screenshots were opened under `.impeccable/review/peach-interactions/final-*.jpg`. A fresh independent review approved this scoped change after inspecting all seven captures and comparing the closed desktop with the restoration baseline. See `.impeccable/review/peach-interactions/finish-review.md`.

The detector ran once on five targets, returning eight colour/type advisories without a primary finding. A Taste lint `--help` invocation unexpectedly scanned 79 files and reported eight failures and four warnings, mostly retained thin-rule/gradient rules plus pre-existing Tailwind and article-copy findings. The peach rules and gradient are user-approved; this is not a clean style-lint result and no rerun is claimed. Local evidence is under ignored `.impeccable/review/peach-interactions/`. Physical touch, an OS reduced-motion preference, performance traces and deployment remain unverified; reduced-motion behavior is covered by real-composable unit tests. [Detailed evidence boundaries](performance.md#current-interaction-evidence).

---

## Historical restoration baseline — November 17, 2026

This section records the restoration before the November 18 interaction additions. Its checks and cursor description apply to that baseline revision.

The user selected **Original peach layout — introduction/sidebar with projects alongside it**. This explicit restoration supersedes the assembly and fluid-letter directions below. The visual structure comes from `1b1fb5c`, adapted to the current typed content queries and CMS boundaries; it is not a new art-direction exercise.

The homepage uses a normal-flow header, two equal desktop columns, the original name/headline/full source summary and five arrow navigation links on the left, with compact recent-project rows on the right. Below `768px`, these stack in document flow. Peach `#fff0e3`, charcoal `#282829`, rust `#963b18`, soft orange `#fea75f` and locally bundled Inter Variable restore the identity. Current token values live in [DESIGN.md](../DESIGN.md) and [main.css](../src/assets/css/main.css).

The original cursor behavior returns as a decorative `200px` radial glow contracting to `20px` over links/buttons. Position updates use event-scheduled direct transforms with no idle loop; hiding, blur and pointer leave pause work. Reduced motion, coarse pointers and no-hover input disable it. The old letter components, spring utility and Epilogue dependency are removed, with local backups under ignored `.impeccable/review/warm-restore/before/`.

Canonical professional facts, URLs, CMS/API/query contracts and existing inner-page filters/history, copy controls, disclosures and resume exports remain in scope for preservation. Retired 3D experiences remain removed. Earlier test totals, captures, measurements and review verdicts apply only to their historical revisions.

### Restoration baseline checks

ESLint/typecheck exited 0; 25 unit and 17 production-site tests passed; build and static generation of 26 routes completed; all 81 protected hashes match. Six public page types at 375×812, 768×1024 and 1024×768 had one h1, five navigation links and no overflow. Desktop light/dark at 1440×900, the 512×834 in-app view, native pointer positioning/contraction, filter/Back, announced copying and resume expand-all were checked. Seven inspected final captures and command logs are under `.impeccable/review/warm-restore/`.

The detector ran once with an Inter overuse warning and radius/type-ramp/gradient advisories. Taste lint on five targets reported two thin-rule failures plus Inter/outlined-label warnings. The original Inter, thin link separators and bordered labels are retained for the explicit restoration; style lint is not claimed clean. A fresh independent review found no material fixes and approved this scoped restoration; see `.impeccable/review/warm-restore/finish-review.md`. Reduced-motion/coarse-input/hidden-state logic was source-inspected; OS preference emulation, physical touch/device performance and deployment remain unverified. [Detailed evidence boundaries](performance.md#historical-restoration-evidence).

---

## Historical letter-motion correction — superseded

In the earlier correction, the user rejected project-piece assembly and clarified the intended reference: “The fluid letters, cursor response and text forming as you scroll.” That decision superseded the assembly direction and its prior interpretation of the reference; the peach restoration now supersedes both proofs.

CUA observation of [Moxen](https://moxen.cl/) identified two specific behaviors: small individual `i` glyphs break apart under the pointer and remain loose along the giant wordmark's contours; paragraph `.word` spans translate from the right as scrolling forms readable lines. These observations describe the motion reference, not code or visual styling to copy.

That scope was a working homepage letter-motion proof: an independent spring glyph implementation combines pointer and scroll targets, using Ivan Lara's name and the existing source summary. That proof retained the then-current palette, inner pages, professional content and CMS boundaries, replacing the image-assembly target at that time.

Its local implementation and verification were recorded below; independent review found no material blocker in the scoped motion proof. No prior assembly test result, score or ship verdict establishes the quality or behavior of this letter-motion proof.

## Historical letter-proof evidence — superseded

That prototype brought coherent words from the right in reading order while the pointer breaks individual glyphs independently. Historical `final-*` captures, `verification.json` and `browser-checks.json` are under `.impeccable/review/fluid-letters/`; `final-desktop-forming.jpg` records the corrected word-prefix sequence and constant word offsets. Unsettled captures were replaced after condition waits; `reference-cursor` remains reference observation only.

Full lint/typecheck exited 0, 44/44 unit tests and 17/17 site tests passed, build and generation of 26 routes passed, and all 81 protected files remained unchanged. Seven browser sizes, including the then-current 512×834 in-app browser, had no horizontal overflow. Enhanced controls fitted; the 390px-high static fallback used normal flow. Native pointer checks recorded about 35–38px headline displacement with no text selection; keyboard Read text announced status and cleared summary transforms. [Detailed sizes and evidence boundaries](performance.md#historical-fluid-letter-evidence--superseded).

The fresh independent review opened twelve proof captures plus the reference capture, reported no material blocker, confirmed the four prior fixes and covered the crowding regression. Its ship disposition is limited to this motion proof, without final art-direction approval or an exact reference-contour physics match. Reduced motion was source-inspected without OS emulation; physical touch/device testing, performance traces and deployment were not performed.

---

## Historical assembly direction — superseded

Everything below records the earlier project-piece assembly proposal, implementation and review. Its composition, motion promises and acceptance evidence are historical and do not govern the peach restoration.

### Brief and subject

Moxen supplies motion inspiration: loose elements settle into legible content. Its black oversized-name opening and masthead are an anti-reference for this revision. The user chose “Projects assemble as I scroll.” Balanced recruiter/client audience; actual work must be immediately visible, with direct routes to all professional information.

Inventory: booking workflows in Booqself; the visual website builder; reusable Nuxt UI components; seven dated roles; frontend/backend breadth; five skill groups; three Nuxt articles; Gastonia; real email/phone; existing resume exports. No new professional claims.

### Argument and words

- Make complexity usable. Proof: fragments of the real website-builder preview assemble into a complete application image. Name and source role remain visible beside a real Explore projects action.
- A few useful things. Proof: the three existing featured projects, descriptions, technologies and real destinations.
- Across the stack. Proof: exact profile summary, existing location, resume link.
- Experience. Proof: three latest dated roles, each linked to the complete resume.
- Different parts. One product. Proof: five existing expandable skill groups.
- Things I write. Proof: two latest articles and original slugs.
- Let’s make it work. Action: real email, contact and resume routes.

### Direction and selection

Taste direction: The pinned poster, seed 1587995290. Chosen over name-as-monument (the rejected prior structure) and contact-sheet (too much simultaneous small material for limited-resolution previews). Epilogue and cobalt field are adopted. Hero redrawn because the dealt dim-room photograph does not exist; portraits also do not exist, so the replacement uses real product UI in the fixed frame. About uses side facts / wide paragraph rather than invented team portraits. No stock, generated or substitute imagery was added.

The installed Impeccable CLI completed its concept roll after a network retry. Its version-qualified evidence is retained in the local [roll transcript](../.impeccable/review/product-assembly/direction-roll.txt) and `.impeccable/questions/roll.json`. This CLI returned an eight-character key rather than the reviewer’s sixteen-character reference format. That format is unavailable; no reference is fabricated and the observed roll was not skipped. Seven grounded systems considered: product storyboard; exhibition index; folded publication; component catalogue; project projection; assembly poster; conversational working journal. Candidate six, assembly poster, matches the independently dealt pinned-poster composition and the user’s confirmed interaction.

Catalog challengers were assessed against audience identification and product clarity. Tensegrity is declined: keep the discipline that each moving piece has a structural role, without decorative rods/cords. Processed film is declined: keep authored pacing, without nostalgic grain or invented footage. Monochrome product marketing is declined because it repeats the rejected world: keep immediate proof beside each claim. The reference-setting system and data-sublime field are declined: keep density discipline and deterministic motion, without tiny type, rules, strobing or monospace costume. The VU-meter bridge is also declined: keep precise, bounded feedback without an instrument-panel costume. No challenger assets are incorporated.

Idea: On this page, Ivan’s booking flow, visual builder and reusable components become a product that visibly comes together. The visitor can choose which of those actual products assembles. The six pieces end in one exact image; this is a portfolio demonstration, not an invented interactive version of the product.

### Tokens and composition

Cobalt #0034eb; white #ffffff; action yellow #e9e34a; paper #f5f6f7; ink #17242e; secondary surface #e7ecef. Dark reading surfaces use navy #122337 and pale ink #f6f8fb; shared primary controls and links adapt to pale blue #acc2ff through both --color-primary and --color-accent. One locally bundled OFL Epilogue family, bold display and plain reading text. Tight tracking stops at -.04em. All source images keep their original colours.

One compact header replaces the reference’s masthead. The hero is a vertical poster: full-width two-line thesis, compact identity/action row, large lower product preview, preview selectors. It is not a left-copy/right-device template. Featured work uses complete panels; prose, dated experience, skills and writing each have their own composition. No hairline framework, glass or decorative badges.

### Motion thesis and limits

Focal moment: six cropped pieces of one actual UI meet as ordinary scrolling advances a bounded sticky scene. Scroll can reverse it. Source image and text are complete before enhancement. Supporting feedback: masked project selection, rolling nav labels, filter movement, disclosures and small control responses. Project images gently settle as they enter. No repeated fade-up programme, cursor replacement, scroll interception, looping marquee or autoplay demo.

One scheduled frame handles scroll measurements. No idle render loop; offscreen/hidden states cancel pending work. Reduced motion and short landscape show a whole image without the sticky journey. Touch uses normal scrolling and 44px preview buttons. All substantive content remains HTML and public destinations remain independent of motion.

### Verification approach

The in-app viewport override did not apply (actual innerWidth stayed 1280), so responsive verification uses CUA-controlled Chrome with actual dimensions asserted. The taste standalone browser inspector is not run because this environment requires CUA for browser operations. Equivalent rendered checks and screenshots use CUA at desktop/tablet/mobile widths. Static taste lint and the Impeccable detector run on the changed implementation. Bounded build inspection: one combined desktop/mobile round, one consolidated correction batch and one confirmation round. Functional regressions, CMS preservation and build checks remain separate from visual judgment.

### Build inspection, round one (historical)

Seen in one second: a bright product poster coming together.
Idea: the real visual builder resolves from six working pieces into one usable interface.
Live thing: select a real project and assemble its preview by ordinary scrolling.
Layout words: hero=assembly poster / work=full panels / about=wide prose / experience=dated bands / skills=active list / writing=reading rows / contact=display email.
Scores: design 7.5, usability 6, creativity 8, content 8; overall 7.15 before corrections.
Caps: fragments visibly overlapped the bottom controls in the desktop capture.
Top three corrections: clip fragment travel to its stage; restore Nuxt UI filled-action ink contrast by keeping link resets in the base layer; explicitly space article prose headings and paragraphs. Use the sharper website-builder source for the opening, retaining the other real previews as choices.


### Assembly implementation and correction confirmation (historical)

The removed scene was `src/components/molecules/ml-product-assembly.vue` with pure progress/transform math in `src/utils/product-assembly.ts`. Six decorative source-image crops meet at zero transform by 76% of a `178svh` normal-scroll track; scrolling back separates them. The complete website-builder preview is the initial selection. All three existing featured previews retain native colours and real destinations. The whole image remains available before enhancement and without JavaScript; reduced motion and short landscape remove the sticky journey. Hidden/offscreen work is cancelled, no idle loop is scheduled, and observers/listeners are released on unmount. Normal navigation uses a brief hover/focus label roll with a reduced-motion alternative.

The final correction packet is `.impeccable/review/product-assembly/`. Its first independent review required four fixes: recover the lower assembly row at 1280×720, keep the complete thesis in short landscape, adapt dark Nuxt UI primary controls and remove the raw roll key from prose while documenting the installed format limitation. Its final captures and `finish-verdict.md` recorded all four resolved. This ship verdict is limited to those material fixes; no whole-surface, award score or approved-comp fidelity claim is made. The round-one scores above remain historical.

At that revision, lint, typecheck, 27/27 unit/content tests, 17/17 production-site tests, build and generation of 26 routes passed. The bundle graph is 405,091 bytes uncompressed with a 142,613-byte per-file gzip estimate. Browser evidence includes six home viewports and fifteen inner-page/size combinations, assembly/reversal and selection, filters/Back, resume/skills disclosures, copy and themes. Shared professional navigation and server-only CMS boundaries remain intact; all 81 protected files match the preservation audit.

The detector ran once before the documentation refresh: its 84 findings compare the new font/colours with the superseded Manrope/monochrome DESIGN.md. It reported no other style-antipattern category; it was not rerun after documentation. Static Taste lint covered ten changed implementation targets with zero findings. The standalone Taste browser inspector was not run under the CUA-only browser policy; equivalent rendered checks used CUA-controlled Chrome with actual dimensions verified. In-app viewport override/capture issues required Chrome reset and fresh navigation; old round-one captures are excluded from the final review. No new quality-bar catalog card, sixteen-character reference or approved comp is invented.

Reduced motion was source-inspected and shares the tested short-landscape whole-image branch, without preference emulation. Physical-phone smoothness, frame-time traces, hosted Core Web Vitals and deployment remain unverified. [Performance](performance.md) records the measurement boundaries; [DESIGN.md](../DESIGN.md) and its sidecar now record the restored peach system.
