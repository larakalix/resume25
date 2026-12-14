---
name: "Ivan Lara"
description: "A Felix-based portfolio with a user-approved homepage identity, permanent work previews, and scoped blue accents."
colors:
  background-light: "#fafaf9"
  ink-light: "#1c1917"
  muted-light: "#716b66"
  line-light: "#e7e5e4"
  panel-light: "#f5f5f4"
  hover-light: "#f0eeeb"
  focus-light: "#57534e"
  selection-light: "#e2d7ce"
  background-dark: "#141211"
  ink-dark: "#e7e5e4"
  muted-dark: "#a8a29e"
  line-dark: "#2f2c29"
  panel-dark: "#1c1917"
  hover-dark: "#24211e"
  focus-dark: "#d6d3d1"
  selection-dark: "#51463e"
  home-accent-light: "#2558ad"
  home-accent-dark: "#9dbbfa"
  home-hover-light: "#edf2fa"
  home-hover-dark: "#1c2636"
  home-selection-light: "#dbe6fa"
  home-selection-dark: "#304466"
typography:
  body:
    fontFamily: "Geist Variable, Geist, Arial, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.625
  profile:
    fontFamily: "Geist Variable, Geist, Arial, sans-serif"
    fontSize: "21px"
    fontWeight: 500
    lineHeight: 1.25
    letterSpacing: "-.025em"
  page-title:
    fontFamily: "Geist Variable, Geist, Arial, sans-serif"
    fontSize: "17px"
    fontWeight: 500
    lineHeight: 1.5
    letterSpacing: "-.02em"
  section:
    fontFamily: "Geist Variable, Geist, Arial, sans-serif"
    fontSize: "15px"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "-.018em"
  entry-title:
    fontFamily: "Geist Variable, Geist, Arial, sans-serif"
    fontSize: "15px"
    fontWeight: 500
    lineHeight: 1.5
    letterSpacing: "-.01em"
  supporting:
    fontFamily: "Geist Variable, Geist, Arial, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.6
  list-metadata:
    fontFamily: "Geist Variable, Geist, Arial, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.6
  navigation:
    fontFamily: "Geist Variable, Geist, Arial, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.625
  control:
    fontFamily: "Geist Variable, Geist, Arial, sans-serif"
    fontSize: "13px"
    fontWeight: 500
    lineHeight: 1.5
  text-control:
    fontFamily: "Geist Variable, Geist, Arial, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.5
  article-title:
    fontFamily: "Geist Variable, Geist, Arial, sans-serif"
    fontSize: "18px"
    fontWeight: 500
    lineHeight: 1.5
    letterSpacing: "-.025em"
  article-body:
    fontFamily: "Geist Variable, Geist, Arial, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.8
  article-section:
    fontFamily: "Geist Variable, Geist, Arial, sans-serif"
    fontSize: "15.5px"
    fontWeight: 500
    lineHeight: 1.6
    letterSpacing: "-.015em"
  footer:
    fontFamily: "Geist Variable, Geist, Arial, sans-serif"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: 1.625
  signature:
    fontFamily: "Georgia, serif"
    fontSize: "28px"
    fontWeight: 400
    lineHeight: 1.625
    letterSpacing: "-2px"
  cursor-hint:
    fontFamily: "Geist Variable, Geist, Arial, sans-serif"
    fontSize: "11px"
    fontWeight: 400
    lineHeight: 1.5
  keyboard:
    fontFamily: "Geist Variable, sans-serif"
    fontSize: "11px"
    fontWeight: 400
    lineHeight: 1
  profile-mobile:
    fontFamily: "Geist Variable, Geist, Arial, sans-serif"
    fontSize: "20px"
    fontWeight: 500
    lineHeight: 1.25
    letterSpacing: "-.025em"
  home-lead:
    fontFamily: "Geist Variable, Geist, Arial, sans-serif"
    fontSize: "26px"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "-.025em"
  home-lead-mobile:
    fontFamily: "Geist Variable, Geist, Arial, sans-serif"
    fontSize: "23px"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "-.025em"
  featured-category:
    fontFamily: "Geist Variable, Geist, Arial, sans-serif"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: 1.5
  featured-description-mobile:
    fontFamily: "Geist Variable, Geist, Arial, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.6
rounded:
  keycap: "4px"
  brand: "5px"
  hint: "6px"
  cv-mobile: "7px"
  field: "8px"
  list-mark: "9px"
  tool: "10px"
  icon-well: "11px"
  row: "14px"
  dialog: "16px"
  pill: "999px"
  circle: "50%"
spacing:
  tight: "4px"
  compact: "8px"
  small: "12px"
  row: "14px"
  medium: "16px"
  content: "20px"
  gutter: "24px"
  large: "32px"
  page-head: "40px"
  cv-mobile: "56px"
  section-mobile: "72px"
  cv-section: "80px"
  section: "96px"
  home-section: "72px"
  home-section-mobile: "56px"
  home-projects: "48px"
  home-projects-mobile: "40px"
components:
  button:
    backgroundColor: "{colors.background-light}"
    textColor: "{colors.ink-light}"
    typography: "{typography.control}"
    rounded: "{rounded.pill}"
    padding: "6px 14px"
  text-button:
    backgroundColor: "transparent"
    textColor: "{colors.muted-light}"
    typography: "{typography.text-control}"
    padding: "4px 0"
  theme-control:
    backgroundColor: "transparent"
    textColor: "{colors.muted-light}"
    rounded: "{rounded.tool}"
    padding: "13px"
    size: "44px"
  desktop-navigation:
    textColor: "{colors.muted-light}"
    typography: "{typography.navigation}"
  mobile-menu:
    backgroundColor: "{colors.background-light}"
    textColor: "{colors.muted-light}"
    rounded: "{rounded.row}"
    padding: "8px"
  search-input:
    backgroundColor: "{colors.panel-light}"
    textColor: "{colors.ink-light}"
    rounded: "{rounded.field}"
    padding: "10px 12px"
  project-row:
    textColor: "{colors.ink-light}"
    rounded: "{rounded.row}"
    padding: "12px 10px"
  article-row:
    textColor: "{colors.ink-light}"
    rounded: "{rounded.row}"
    padding: "12px 10px"
  contact-row:
    textColor: "{colors.ink-light}"
    padding: "2px 0"
  cv-details:
    textColor: "{colors.ink-light}"
  article-body:
    textColor: "{colors.muted-light}"
    typography: "{typography.article-body}"
  footer-signature:
    textColor: "{colors.ink-light}"
    typography: "{typography.signature}"
  featured-project:
    textColor: "{colors.ink-light}"
    rounded: "{rounded.tool}"
    padding: "16px 10px"
  featured-preview:
    backgroundColor: "{colors.panel-light}"
    rounded: "{rounded.field}"
    width: "176px"
    padding: "7px"
  home-contact-button:
    backgroundColor: "{colors.background-light}"
    textColor: "{colors.home-accent-light}"
    typography: "{typography.control}"
    rounded: "{rounded.pill}"
    padding: "6px 14px"
---

# Design System: Ivan Lara

## Overview

**Creative North Star: "Felix personal index, rebuilt"**

[Felix](https://felix-nextjs-template-liard.vercel.app/) is the shared visual baseline. A user-approved homepage refinement adds a clearer personal lead, permanent project screenshots, and scoped blue accents within the same 640px Geist layout. The header, footer, cursor, theme behavior, and other public pages keep the shared system.

[Felix CSS](src/assets/css/felix.css), the [Fx components](src/components/felix/), and rewritten [pages](src/pages/) define the system. Nuxt UI supplies the UApp shell; the visible controls use native HTML. The custom cursor, visible focus and hover emphasis support the native controls. Content, CMS/query boundaries, factual records, imagery, and public destinations remain governed by [PRODUCT.md](PRODUCT.md). The [cleanup report](docs/cleanup.md) records baseline verification. The current homepage refinement and its checks are recorded in the [surface brief](.impeccable/surfaces/src-pages-index-vue.md).

**Key Characteristics:**

- A centered 640px column across all public pages.
- Stone light and dark themes with blue accents scoped to the homepage.
- A clear homepage identity and permanent work previews; compact editorial lists elsewhere.
- Native controls with a newly implemented cursor, focus, and hover system.

## Colors

### Primary

Homepage blue is scoped to section and inline links, contact actions, featured categories, and focus. Its hover and selection tones have separate light/dark tokens. The overrides live on the homepage root in [index.vue](src/pages/index.vue); the shared header, footer, cursor, and other pages keep their existing stone palette.

### Neutral

The palette uses warm stone grounds, dark/light ink, muted supporting text, and quiet rules. Panel and hover tones supply state feedback; focus and selection have dedicated neutral tokens. The frontmatter mirrors the shared light/dark `--f-*` values and their Nuxt UI mappings in [felix.css](src/assets/css/felix.css), alongside the homepage-only overrides. The cursor's decorative gradients are isolated in its component; project images retain their original colours. Header links and tools keep the cursor glow without cursor labels. The introduction has a compact GitHub, email, and resume action row with small decorative icons and 44px targets.

**The Focused List Rule.** In project, writing, experience, contact and search lists, hover or visible keyboard focus keeps the active item fully opaque and dims its siblings to 50% within that group. Pointer hover requires a fine, hover-capable pointer; keyboard focus takes priority. Leaving the group restores every item. The opacity transition is 140ms, reduced motion removes the transition, and print restores full opacity.

## Typography

**Font:** Geist Variable, with Geist, Arial, and sans-serif fallbacks. Version 5.3.1 is bundled locally, with its [SIL OFL license](public/fonts/geist-OFL.txt). The new cursor hint also inherits Geist. The footer alone adds an upright Georgia serif wordmark.

Home uses the profile role at 21px, reducing to 20px below 640px, and a 26px lead reducing to 23px. The lead reads “I build booking tools, content platforms, and creative experiments.” from the existing home-page subtitle configuration. Supporting copy is concise; the professional metadata and full resume remain authoritative. Body, page title, section, entry, supporting copy, controls, and metadata use the other roles in the frontmatter. General headings inherit restrained negative tracking. List descriptions are compact; articles use the more spacious article-body role with small in-body headings. The signature and keyboard hint have their own narrow roles. Topics and technology lists remain plain text.

Effective typography comes from [home](src/pages/index.vue), [project list](src/components/felix/fx-project-list.vue), [article list](src/components/felix/fx-article-list.vue), [articles](src/pages/post/[slug].vue), [resume](src/pages/resume.vue), [header](src/components/felix/fx-header.vue), [search](src/components/felix/fx-search.vue), and [footer](src/components/felix/fx-footer.vue).

## Layout

The content container is `min(640px, calc(100% - 48px))`, with a normal-flow header and 24px minimum side gutters. Main padding is 96px top and 112px bottom, changing to 64px and 80px below 640px. Article pages use 24px top padding. Page headers end with 40px of space. Home alone uses 72px top padding, reducing to 48px below 640px. Home sections use 72px spacing, reducing to 56px; the first Projects section uses 48px, reducing to 40px. The introduction uses 28px before its copy, 12px between paragraphs, and 16px before its action row. Project studies use 96px spacing, reducing to 72px below 540px.

Home introduces a 48px circular portrait, the larger identity and lead, source metadata with North Carolina spelled out, real project previews, writing and experience rows, and direct contact actions. The profile line has no clock. [Featured projects](src/components/felix/fx-featured-projects.vue) permanently show 176px-wide screenshot frames, reducing to 112px below 640px, with full descriptions and tag-derived Booking, Publishing, or Creative tools categories. The tonal frames have 7px padding on desktop and 4px on mobile, an 8px outer radius, and a 3px inner image radius. Images retain their complete 16:10 composition. Original project order, destinations, and analytics remain connected. The projects-page index and article indexes inherit the shared reactive row: 66px minimum height, 12px by 10px padding, −10px inline margins, 14px corners, and 14px gaps. Their 40px marks use project glyphs with 11px corners or article documents with 9px corners. Desktop index descriptions truncate, with keyboard focus allowing wrapping. At 539px and below, project summaries show up to three lines with top-aligned rows, while article excerpts show up to two lines. Project categories hide and article dates move below their copy there. Blog groups source years with 72px between groups.

[Projects](src/pages/projects.vue) retain technology/history filters, then an index that links to full project studies on the same page. Study sections use 96px spacing, reducing to 72px below 540px, with full source descriptions, topics, and bordered screenshots.

[Contact](src/pages/contact.vue) uses 48px-minimum ruled rows and a 104px label column, reducing to 76px at 540px and below. Copy feedback stays in flow. The [resume](src/pages/resume.vue) is a single-column native document: a 40px emblem timeline, full achievements with native details, and ruled skills/qualifications. At 540px and below, emblems become 32px and skill rows stack. Resume section spacing changes from 80px to 56px. Article adjacency uses two columns, stacking at 540px and below.

The header shows five route links on desktop, plus search and theme tools; a native details menu replaces route links below 640px. Buttons, tools, and navigation links generally have 44px targets; native project filter buttons have both a 44px minimum width and height. Section action links use 24px minimum height on desktop and 44px on mobile. Search opens a native dialog capped at 520px with a 16px viewport inset. Errors and states share the same shell and type hierarchy.

## Elevation & Depth

Rows remain flat at rest. Subtle shadows distinguish pill controls and icon wells; the mobile menu uses a small floating shadow. The search dialog uses a dimmed, blurred backdrop. Tonal hover/focus surfaces carry most depth, and source imagery supplies the main visual detail.

Homepage featured screenshots scale to 1.02 on hover/focus over 220ms; reduced motion removes that transition and scaling. Colour, background, and border feedback uses 160ms. Page navigation uses a 100ms outgoing fade and a 360ms incoming opacity/16px upward reveal with `cubic-bezier(.22,1,.36,1)`. Direct content groups stagger by 40ms, capped at 120ms, for a 480ms entry lifecycle. The header, footer, and cursor remain outside page motion; the fixed article progress indicator is excluded. Cross-route section links fade in place so their scroll geometry stays stable. Initial server-rendered content is immediately visible, and same-path filters/hash changes keep the existing page key. The controller in [app.vue](src/app.vue) disables CSS transitions and sets duration to zero for reduced motion, updates when the media preference changes, and cleans up its listener and temporary entry offset. Print output forces content fully opaque. The [new cursor](src/components/felix/fx-cursor.vue) uses a 160px aura with 220ms contraction to a 0.14 scale over controls, a 140ms opacity response, and small optional labels. It schedules pointer updates through animation frames and hides on scrolling, keyboard input, route changes, blur, pointer leave, visibility changes, or media-preference changes. Reduced motion, coarse pointers, and no-hover input disable it. The native cursor remains available. Anchor navigation uses native instant scrolling. Global reduced-motion rules explicitly choose auto scrolling and remove animations, transitions, and pressed movement.

## Shapes

Pill actions, rounded icon wells, soft hover rows, and a circular portrait are the recurring forms. Article document marks use the list-mark radius; project glyphs and generic experience wells use the slightly larger icon-well radius. Project-study screenshots use the field radius; homepage previews use the field radius for their outer frame and a 3px inner radius inside softly rounded rows. Header tools and contact emphasis use the tool radius; the mobile menu uses the row radius and the search dialog uses the dialog radius. Smaller code, keyboard, cursor-label, and mobile CV forms keep their source-specific radii.

## Components

- **Header, footer, and icons:** fresh [header](src/components/felix/fx-header.vue), [footer](src/components/felix/fx-footer.vue), and [inline SVG icons](src/components/felix/fx-icon.vue) define the chrome. The footer uses real social destinations, copyright, and a serif signature. Theme state is controlled by the native [theme button](src/components/felix/fx-theme-toggle.vue).
- **Search:** the [native dialog](src/components/felix/fx-search.vue) searches real pages, project names, and article titles. Its source provides Cmd/Ctrl+K, explicit Escape closure, a focused search input, loading/retry/empty feedback, and opener focus restoration. The sidecar sample represents its field and result styling, not an execution test.
- **Sections and lists:** [section headings](src/components/felix/fx-section-heading.vue) combine a compact title, flexible rule, and action or count. Project rows use source-selected calendar, layers, contour, or fallback glyphs; their full studies retain real screenshots. Article rows use document marks and source dates. Interactive lists use the shared `data-focus-list` treatment; static prose, topic labels and navigation keep their ordinary reading behavior.
- **Featured home work:** permanent screenshots pair with full descriptions and categories derived from existing tags. Direct external links retain source order, accessible technology text, analytics, keyboard focus, and reduced-motion treatment. Blue emphasis stays local to home.
- **Project studies:** the projects-page index links to same-page study anchors. Each study provides its real screenshot, topics, description, and destination.
- **Native actions:** pill buttons carry primary contact, download, retry, and recovery actions. Text buttons carry secondary actions. Filters use native pressed buttons; the contact page retains copy status and fallback behavior through its utility.
- **Resume details:** native details/summary rows reveal additional achievements. Expand/collapse-all state, source achievements, anchors, PDF/text downloads, and complete print-only details remain represented in the new page.
- **Articles:** the rewritten article page supplies readable prose, source metadata, plain topics, reading progress, code/quote/table treatments, and previous/next links.
- **Focus and states:** focus uses a 2px outline with 4px offset, neutral in the shared system and blue within home. [State output](src/components/felix/fx-state.vue) and [errors](src/error.vue) use rules, plain copy, native retries, and the shared shell. Current browser, device, and deployment status must come from fresh evidence.

## Do's and Don'ts

### Do:

- **Do** use shared `--f-*` tokens and Fx components, with the approved homepage overrides kept local.
- **Do** preserve source facts, imagery, destinations, content/query boundaries, and factual exports.
- **Do** keep row text readable during hover and keyboard focus.
- **Do** retain native controls, direct links, visible focus, and reduced-motion alternatives.

### Don't:

- **Don't** spread homepage blue, identity scale, or featured-preview styling to other pages without an explicit direction.
- **Don't** add card grids or bordered topic badges to the compact editorial lists.
- **Don't** substitute template employers, projects, testimonials, or unverified professional claims.
- **Don't** claim browser, device, or deployment verification without current evidence.
