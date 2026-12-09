---
name: "Ivan Lara"
description: "A fresh Felix-inspired portfolio built with native controls, stone surfaces, compact type, and real work."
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
typography:
  body:
    fontFamily: "Geist Variable, Geist, Arial, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.625
  profile:
    fontFamily: "Geist Variable, Geist, Arial, sans-serif"
    fontSize: "15px"
    fontWeight: 500
    lineHeight: 1.25
    letterSpacing: "-.018em"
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
  home-section: "112px"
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
---

# Design System: Ivan Lara

## Overview

**Creative North Star: "Felix personal index, rebuilt"**

[Felix](https://felix-nextjs-template-liard.vercel.app/) is the visual reference for the portfolio. Compact identity, stone-coloured surfaces, small headings, thin rules and generous vertical space let the source-backed work lead.

[Felix CSS](src/assets/css/felix.css), the [Fx components](src/components/felix/), and rewritten [pages](src/pages/) define the system. Nuxt UI supplies the UApp shell; the visible controls use native HTML. The custom cursor, visible focus and hover emphasis support the native controls. Content, CMS/query boundaries, factual records, imagery, and public destinations remain governed by [PRODUCT.md](PRODUCT.md). This source-derived record is verified by the [current cleanup and regression report](docs/cleanup.md).

**Key Characteristics:**

- A centered 640px column across all public pages.
- Stone light and dark themes with restrained tonal feedback.
- Compact Geist typography, ruled lists, and real project imagery.
- Native controls with a newly implemented cursor, focus, and hover system.

## Colors

### Neutral

The palette uses warm stone grounds, dark/light ink, muted supporting text, and quiet rules. Panel and hover tones supply state feedback; focus and selection have dedicated neutral tokens. There is no separate brand-accent colour. The frontmatter mirrors the current light/dark `--f-*` values and their Nuxt UI mappings in [felix.css](src/assets/css/felix.css). The cursor's decorative gradients are isolated in its component; project images retain their original colours.

**The Readable Rows Rule.** Keep sibling row text at full contrast while hover or focus adds a tonal surface to the active row.

## Typography

**Font:** Geist Variable, with Geist, Arial, and sans-serif fallbacks. Version 5.3.1 is bundled locally, with its [SIL OFL license](public/fonts/geist-OFL.txt). The new cursor hint also inherits Geist. The footer alone adds an upright Georgia serif wordmark.

Body, profile, page title, section, entry, supporting copy, controls, and metadata use the separate roles in the frontmatter. General headings inherit restrained negative tracking. List descriptions are compact; articles use the more spacious article-body role with small in-body headings. The signature and keyboard hint have their own narrow roles. Topics and technology lists remain plain text.

Effective typography comes from [home](src/pages/index.vue), [project list](src/components/felix/fx-project-list.vue), [article list](src/components/felix/fx-article-list.vue), [articles](src/pages/post/[slug].vue), [resume](src/pages/resume.vue), [header](src/components/felix/fx-header.vue), [search](src/components/felix/fx-search.vue), and [footer](src/components/felix/fx-footer.vue).

## Layout

The content container is `min(640px, calc(100% - 48px))`, with a normal-flow header and 24px minimum side gutters. Main padding is 96px top and 112px bottom, changing to 64px and 80px below 640px. Article pages use 24px top padding. Page headers end with 40px of space. Home sections use 112px spacing, reducing to 72px below 640px. Project studies use 96px spacing, reducing to 72px below 540px.

Home introduces a 44px circular portrait, source profile with North Carolina spelled out, real project and writing lists, experience rows, and direct contact actions. The profile line has no clock. Project and article indexes inherit the shared reactive row: 66px minimum height, 12px by 10px padding, −10px inline margins, 14px corners, and 14px gaps. Their 40px marks use project glyphs with 11px corners or article documents with 9px corners. Desktop index descriptions truncate, with keyboard focus allowing wrapping. At 539px and below, project summaries show up to three lines with top-aligned rows, while article excerpts show up to two lines. Project categories hide and article dates move below their copy there. Blog groups source years with 72px between groups.

[Projects](src/pages/projects.vue) retain technology/history filters, then an index that links to full project studies on the same page. Study sections use 96px spacing, reducing to 72px below 540px, with full source descriptions, topics, and bordered screenshots.

[Contact](src/pages/contact.vue) uses 48px-minimum ruled rows and a 104px label column, reducing to 76px at 540px and below. Copy feedback stays in flow. The [resume](src/pages/resume.vue) is a single-column native document: a 40px emblem timeline, full achievements with native details, and ruled skills/qualifications. At 540px and below, emblems become 32px and skill rows stack. Resume section spacing changes from 80px to 56px. Article adjacency uses two columns, stacking at 540px and below.

The header shows five route links on desktop, plus search and theme tools; a native details menu replaces route links below 640px. Buttons, tools, and navigation links generally have 44px targets; native project filter buttons have both a 44px minimum width and height. Section action links use 24px minimum height on desktop and 44px on mobile. Search opens a native dialog capped at 520px with a 16px viewport inset. Errors and states share the same shell and type hierarchy.

## Elevation & Depth

Rows remain flat at rest. Subtle shadows distinguish pill controls and icon wells; the mobile menu uses a small floating shadow. The search dialog uses a dimmed, blurred backdrop. Tonal hover/focus surfaces carry most depth, and source imagery supplies the main visual detail.

Colour, background, and border feedback uses 160ms. Route opacity enters in 180ms and leaves in 100ms, with `cubic-bezier(.2,.8,.2,1)`. The [new cursor](src/components/felix/fx-cursor.vue) uses a 160px aura with 220ms contraction to a 0.14 scale over controls, a 140ms opacity response, and small optional labels. It schedules pointer updates through animation frames and hides on scrolling, keyboard input, route changes, blur, pointer leave, visibility changes, or media-preference changes. Reduced motion, coarse pointers, and no-hover input disable it. The native cursor remains available. Anchor navigation uses native instant scrolling. Global reduced-motion rules explicitly choose auto scrolling and remove animations, transitions, and pressed movement.

## Shapes

Pill actions, rounded icon wells, soft hover rows, and a circular portrait are the recurring forms. Article document marks use the list-mark radius; project glyphs and generic experience wells use the slightly larger icon-well radius. Screenshots use the field radius. Header tools and contact emphasis use the tool radius; the mobile menu uses the row radius and the search dialog uses the dialog radius. Smaller code, keyboard, cursor-label, and mobile CV forms keep their source-specific radii.

## Components

- **Header, footer, and icons:** fresh [header](src/components/felix/fx-header.vue), [footer](src/components/felix/fx-footer.vue), and [inline SVG icons](src/components/felix/fx-icon.vue) define the chrome. The footer uses real social destinations, copyright, and a serif signature. Theme state is controlled by the native [theme button](src/components/felix/fx-theme-toggle.vue).
- **Search:** the [native dialog](src/components/felix/fx-search.vue) searches real pages, project names, and article titles. Its source provides Cmd/Ctrl+K, explicit Escape closure, a focused search input, loading/retry/empty feedback, and opener focus restoration. The sidecar sample represents its field and result styling, not an execution test.
- **Sections and lists:** [section headings](src/components/felix/fx-section-heading.vue) combine a compact title, flexible rule, and action or count. Project rows use source-selected calendar, layers, contour, or fallback glyphs; their full studies retain real screenshots. Article rows use document marks and source dates. Every row keeps readable sibling text during emphasis.
- **Project studies:** the index uses direct external destinations on home and same-page study anchors on the projects page. Each study provides its real screenshot, topics, description, and destination.
- **Native actions:** pill buttons carry primary contact, download, retry, and recovery actions. Text buttons carry secondary actions. Filters use native pressed buttons; the contact page retains copy status and fallback behavior through its utility.
- **Resume details:** native details/summary rows reveal additional achievements. Expand/collapse-all state, source achievements, anchors, PDF/text downloads, and complete print-only details remain represented in the new page.
- **Articles:** the rewritten article page supplies readable prose, source metadata, plain topics, reading progress, code/quote/table treatments, and previous/next links.
- **Focus and states:** focus uses a 2px neutral outline with 4px offset. [State output](src/components/felix/fx-state.vue) and [errors](src/error.vue) use rules, plain copy, native retries, and the shared shell. Current browser, device, and deployment status must come from fresh evidence.

## Do's and Don'ts

### Do:

- **Do** use the fresh `--f-*` tokens and Fx source components across every public page.
- **Do** preserve source facts, imagery, destinations, content/query boundaries, and factual exports.
- **Do** keep row text readable during hover and keyboard focus.
- **Do** retain native controls, direct links, visible focus, and reduced-motion alternatives.

### Don't:

- **Don't** bypass shared tokens or duplicate shell components.
- **Don't** add card grids or bordered topic badges to the compact editorial lists.
- **Don't** substitute template employers, projects, testimonials, or unverified professional claims.
- **Don't** claim browser, device, or deployment verification without current evidence.
