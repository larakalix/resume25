---
name: Ivan Lara
description: The original peach portfolio layout with an introduction/sidebar and projects alongside it.
colors:
  primary: "#963b18"
  primary-dark: "#ffb480"
  orange: "#fea75f"
  white: "#fff0e3"
  background-light: "#fff0e3"
  foreground-light: "#282829"
  paragraph-light: "#5b5048"
  surface-light: "#f3e2d2"
  surface-muted-light: "#eddbca"
  border-light: "#d8bfaa"
  accent-soft-light: "#ffdec5"
  background-dark: "#282829"
  foreground-dark: "#fff0e3"
  paragraph-dark: "#d3c5b9"
  surface-dark: "#333031"
  surface-muted-dark: "#3d3632"
  border-dark: "#68594e"
  accent-soft-dark: "#503724"
typography:
  display:
    fontFamily: "Inter Variable, Inter, sans-serif"
    fontSize: "clamp(36px, 4vw, 48px)"
    fontWeight: 650
    lineHeight: 1.15
    letterSpacing: "-.035em"
  intro-summary:
    fontFamily: "Inter Variable, Inter, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.7
  headline:
    fontFamily: "Inter Variable, Inter, sans-serif"
    fontSize: "clamp(36px, 4vw, 48px)"
    fontWeight: 650
    lineHeight: 1.15
    letterSpacing: "-.035em"
  section:
    fontFamily: "Inter Variable, Inter, sans-serif"
    fontSize: "24px"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "-.025em"
  title:
    fontFamily: "Inter Variable, Inter, sans-serif"
    fontSize: "18px"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "-.025em"
  body:
    fontFamily: "Inter Variable, Inter, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.65
  navigation:
    fontFamily: "Inter Variable, Inter, sans-serif"
    fontSize: "14px"
    fontWeight: 500
    lineHeight: 1.65
  identity:
    fontFamily: "Inter Variable, Inter, sans-serif"
    fontSize: "18px"
    fontWeight: 600
    lineHeight: 1.65
    letterSpacing: "-.025em"
rounded:
  card: "8px"
  media: "5px"
  circle: "50%"
spacing:
  compact: "8px"
  small: "16px"
  control: "20px"
  medium: "24px"
  large: "32px"
  column: "64px"
components:
  sidebar-link:
    textColor: "{colors.foreground-light}"
    minHeight: "48px"
    padding: "8px 0"
  theme-control:
    backgroundColor: "transparent"
    textColor: "{colors.foreground-light}"
    rounded: "{rounded.circle}"
    size: "44px"
  article-card:
    backgroundColor: "{colors.surface-light}"
    textColor: "{colors.foreground-light}"
    rounded: "{rounded.card}"
    padding: "20px"
---

# Design System: Ivan Lara

## Current restoration — November 17, 2026

**Original peach layout — introduction/sidebar with projects alongside it.** The user explicitly selected this restoration. The visual structure comes from `1b1fb5c`, adapted to the current typed content queries and CMS boundaries. [main.css](src/assets/css/main.css) owns the implemented tokens; this record describes that source, without a new art-direction roll or acceptance claim.

The earlier cobalt/Epilogue assembly and fluid-letter proofs are superseded. Their captures, measurements and review verdicts remain historical evidence for those revisions only. [Direction history](docs/portfolio-motion-direction.md) and [performance boundaries](docs/performance.md).

## Colors and type

Peach `#fff0e3` and charcoal `#282829` define the restored identity. Rust `#963b18` supplies the light-theme link, primary-control and focus accent; soft orange `#fea75f` retains the original palette. Dark mode uses charcoal ground, peach ink and `#ffb480` for both `--color-primary` and `--color-accent`. Nuxt UI tokens follow these shared values.

Inter Variable is bundled locally from `@fontsource-variable/inter` 5.3.0. The unmodified SIL OFL license is [inter-OFL.txt](public/fonts/inter-OFL.txt). Body text is `16px / 1.65`; the introduction summary uses `1.7`. Page titles use `clamp(36px, 4vw, 48px) / 1.15`, resolving to `36px` below `768px`. Section headings are `24px / 1.3`. Project titles are `18px`, or `16px` in compact rows. Source images retain their original colours.

## Layout

The shared shell is capped at `1280px`, with `48px` side padding, then `32px` below `1024px`, `24px` below `768px`, and `20px` below `540px`. The header stays in normal document flow. Home shows the brand and theme control; inner pages retain the five-route navigation. Inner-page navigation wraps to a second row below `768px`.

The homepage has two equal desktop columns with a `64px` gap, reduced to `32px` below `1024px`. The left column holds the original name, source headline and full profile summary, direct contact/resume actions, and five arrow navigation links. The right column holds the existing introductory copy and recent projects as compact rows. Project thumbnails are `128×80px`, reducing to `96×72px` below `1024px`. Below `768px`, the introduction/sidebar precedes the projects in ordinary stacked flow. [Homepage surface](.impeccable/surfaces/src-pages-index-vue.md).

Project and article collection grids use three columns, two below `1024px`, and one below `540px`. The existing resume, article and contact content, controls and exports remain part of the current application. There is no sticky letter scene or project-image assembly.

## Components and motion

Cards use warm tonal surfaces and `8px` corners; project media and technology labels use `5px` corners. The theme control is circular and `44px` square. Sidebar links have `48px` minimum height; buttons and ordinary text actions retain `44px` targets. Keyboard focus is a `2px` accent outline with `5px` offset. Active routes are accented and underlined. Technology labels use small bordered containers.

The restored decorative pointer glow follows the original cursor behavior: a `200px` radial glow contracts to `20px` over links and buttons. `AtPointerGlow` updates its position directly with one event-scheduled animation frame, without an idle loop or per-move layout measurement. It pauses on document hiding, window blur and pointer leave, releases listeners on unmount, and is disabled for reduced motion, coarse pointers and no-hover input. The native cursor and all text remain available.

Control feedback uses `160ms`; image scale/filter movement uses `280ms`; arrow feedback and pointer contraction use `240ms`. The shared easing is `cubic-bezier(.22,1,.36,1)`. Reduced motion removes transitions and smooth scrolling. The old fluid-letter components, spring utility and Epilogue package are removed; local backups are under ignored `.impeccable/review/warm-restore/before/`.

## Preservation rules

- Keep the source name, summary, professional facts, project images/destinations, article slugs and download URLs.
- Keep typed content models, repository interfaces, application queries and server-only CMS composition separate from presentation.
- Preserve filters and browser history, resume disclosures and complete print/text exports, copy feedback, themes, SEO and analytics contracts.
- Keep readable HTML, direct links, visible focus and reduced-motion behavior.
- Treat previous motion-proof checks as historical; current build/browser evidence must be recorded separately. Do not revive retired 3D worlds or asset pipelines.
