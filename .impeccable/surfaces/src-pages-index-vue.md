# Current homepage identity

## Purpose

Introduce Ivan Lara and make his booking, publishing, and creative work easy to recognize, inspect, and contact him about. Professional metadata, source facts, and the complete resume remain authoritative.

## Direction

The user approved this homepage refinement beyond the close [Felix baseline](https://felix-nextjs-template-liard.vercel.app/): a larger identity and lead, permanent screenshot previews, and scoped blue accents. Keep the 640px Geist layout, upright header/footer, cursor, theme behavior, and other public pages unchanged.

## Source of truth

[Home](../../src/pages/index.vue) renders the existing home-page subtitle: “I build booking tools, content platforms, and creative experiments.” [Featured projects](../../src/components/felix/fx-featured-projects.vue) use the canonical three-project selection, original order, full descriptions, image paths, URLs, and analytics. Existing tags provide Booking, Publishing, and Creative tools categories. The [shared stylesheet](../../src/assets/css/felix.css) remains the global baseline; [DESIGN.md](../../DESIGN.md) and its sidecar record effective overrides.

## Visual contract

The name is 21px, reducing to 20px below 640px; the portrait is 48px. The lead is 26px, reducing to 23px. Supporting copy stays concise, with North Carolina spelled out and no clock. Featured screenshot frames are 176px desktop and 112px mobile, with 7px/4px tonal padding, an 8px outer radius, and a 3px inner image radius. Full descriptions and complete screenshot composition remain visible. A GitHub/email/resume action row provides 44px targets below the concise introduction. Home top padding is 72px desktop/48px mobile. Home sections use 72px/56px spacing; the first Projects section uses 48px/40px.

Homepage blue is #2558ad in light mode and #9dbbfa in dark mode; local hover tones are #edf2fa/#1c2636 and selection tones #dbe6fa/#304466. Apply them to home links, contact actions, featured categories, and focus. Shared chrome and other pages keep their stone tokens.

## Interaction contract

Use direct project destinations, readable full descriptions, source-derived categories, original tracking, visible keyboard focus, and reduced-motion alternatives. Preserve native URLs/Back, search, contact copying, downloads, CV disclosures, and theme behavior. The decorative cursor retains its shared input and lifecycle rules. The active list item remains fully opaque while its siblings dim to 50%; visible keyboard focus takes priority over mouse hover. This shared treatment covers home projects/experience, project indexes, writing, contact links, search results, and resume contact/timeline groups. It restores on exit, skips hover dimming for coarse pointers, removes transition under reduced motion, and prints at full opacity.

Page navigation uses a 100ms exit fade and 360ms opacity/16px upward entrances, staggered in 40ms steps up to 120ms. Shared chrome stays outside motion. Section-link destinations fade in place; same-path filter/hash changes do not remount pages. Reduced-motion preferences use zero duration and disable CSS transitions. The controller releases its media listener and temporary offset after finish/cancellation.

## Verification scope

The December 14, 2026 homepage refinement passed lint, typecheck, 38 unit tests, 19 production-site tests, and production build with prerendering. Browser checks covered 320/375/768/1024/1280px across light/dark themes, loaded screenshots, one-line introduction actions, keyboard focus with sibling dimming, the new Resume destination and Back, cursor glow, and the absence of navbar cursor labels. No horizontal overflow was observed. Header, theme, cursor, shared styles, project data, source page copy, and analytics files match their pre-refinement hashes. Screenshots and check output remain outside the source tree. [Cleanup verification](../../docs/cleanup.md) records the earlier pass. Physical-device, assistive-technology, performance-profile, remote-CMS, and deployment validation remain separate.

The page-motion follow-up passed the same 38 unit and 19 production-site tests, lint, typecheck, and production build. Browser observations confirmed the fade/lift and group delays, steady header, rapid navigation, filters/Back, article progress position, search destinations, correct section offsets, and 375px navigation without overflow or stuck transition classes. An isolated check of the actual compiled app controller exercised simulated reduced-motion changes, zero duration, anchor offsets, cancellation, and listener cleanup. This does not claim an operating-system preference or physical-phone test. A sampled screenshot sequence and preview video are outside the repository; their encoding is not a frame-time benchmark.
