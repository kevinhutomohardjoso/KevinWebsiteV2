---
name: "Kevin Hutomo — Obsidian Studio"
description: "High-contrast dark-mode editorial and technical portfolio design system for administration, data, and operations specialist Kevin Hutomo Hardjoso."
---

## Overview

Kevin Hutomo — Obsidian Studio is a dark-mode, high-contrast personal portfolio design system built for clarity, authority, and immediate action. Inspired by modern technical studio portfolios, it pairs monumental geometric display typography with crisp, scannable data cards, subtle structural grid lines, and zero visual clutter.

- **Brand personality:** Precise, reliable, and direct — built for prospective clients evaluating administration, data management, and operational capabilities in seconds.
- **Design style:** High-contrast dark minimalism with hairline structural borders, pill-shaped floating navigation, and restrained monospace section markers (`/SERVICES`, `/PROJECTS`, `01`).

## Colors

The palette is anchored in deep obsidian and charcoal neutrals (`#0E0E0E` to `#201F20`) with crisp off-white and pure-white foregrounds for effortless legibility. Pure white (`#FFFFFF`) is reserved for primary calls to action and hero display headlines, while a single emerald indicator (`#10B981`) signals project availability.

```yaml
colors:
  primary: "#FFFFFF"
  on-primary: "#141313"
  primary-container: "#2B2A2A"
  on-primary-container: "#E5E2E1"
  secondary: "#C9C6C7"
  on-secondary: "#1C1B1C"
  secondary-container: "#201F20"
  on-secondary-container: "#E5E2E1"
  background: "#0E0E0E"
  on-background: "#E5E2E1"
  surface: "#141313"
  on-surface: "#E5E2E1"
  surface-container-lowest: "#0E0E0E"
  surface-container-low: "#1C1B1C"
  surface-container: "#201F20"
  surface-container-high: "#2B2A2A"
  surface-container-highest: "#353435"
  on-surface-variant: "#ADAAAA"
  outline: "#77767B"
  outline-variant: "#313030"
  status-open: "#10B981"
  on-status-open: "#052E16"
  error: "#FFB4AB"
  on-error: "#690005"
```

## Typography

A three-font technical-contrast hierarchy: **Jost** delivers bold, geometric authority for hero names and section headlines; **Instrument Sans** keeps service descriptions, experience bullets, and body copy crisp at every viewport; **Source Code Pro** marks technical indices, section eyebrows (`/01`), and tool tags.

```yaml
typography:
  display-xl:
    fontFamily: "Jost"
    fontSize: 96px
    fontWeight: 800
    lineHeight: 96px
    letterSpacing: -2.5px
  display-xl-mobile:
    fontFamily: "Jost"
    fontSize: 44px
    fontWeight: 800
    lineHeight: 48px
    letterSpacing: -1px
  display-lg:
    fontFamily: "Jost"
    fontSize: 56px
    fontWeight: 800
    lineHeight: 62px
    letterSpacing: -1.5px
  display-lg-mobile:
    fontFamily: "Jost"
    fontSize: 32px
    fontWeight: 800
    lineHeight: 38px
    letterSpacing: -0.75px
  headline-lg:
    fontFamily: "Jost"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 42px
    letterSpacing: -0.75px
  headline-lg-mobile:
    fontFamily: "Jost"
    fontSize: 26px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: -0.5px
  headline-md:
    fontFamily: "Jost"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 30px
    letterSpacing: -0.25px
  headline-sm:
    fontFamily: "Jost"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 26px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.25px
  label-md:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.25px
  mono-md:
    fontFamily: "Source Code Pro"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0.5px
  mono-sm:
    fontFamily: "Source Code Pro"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.75px
```

## Layout & Spacing

Desktop layouts use a centered max-width container (`1680px`) over a full-bleed `#0E0E0E` canvas with subtle `1px` structural grid lines. Hero/top sections directly below the sticky header (`Home.html`, `About.html`, `AboutMobile.html`) use compact vertical padding (`pt-gutter-lg pb-gutter-xl`, `24px` top / `32px` bottom), while subsequent sections use `py-section` (`80px`). Full-page public screens (`Home.html` at `1280x6584` and `HomeMobile.html` at `390x7596`) wrap their outer grid container without `min-h-screen` so the page ends cleanly at `<footer>` with zero trailing empty canvas space. Mobile layouts use a single-column fluid grid with `16px` horizontal padding. Fixed-viewport standalone screens (**Welcome Intro** & **Admin Login**) lock to `1280x608` (`height: min(100vh, 608px)`) on Desktop and `390x884` (`height: min(100vh, 884px)`) on Mobile with `overflow-hidden` and exact `50% 50%` center alignment. All spacing follows a strict `4px` / `8px` rhythm.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 80px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy relies on **tonal surface stepping** and **low-contrast hairline borders** (`1px solid #313030`) rather than heavy drop shadows. Floating navigation pills and modals use `surface-container-low` (`#1C1B1C`) with subtle border separation and backdrop scrims (`#0E0E0E` at high opacity) when modal dialogs are open. The single-row capability ticker uses an inverted dark surface (`surface-container-low` with `primary` text in dark mode), while portrait frames on About screens layer a subtle `12%` opacity brand logo watermark behind the subject. In Light Mode (`html.theme-light`), brand logos use `.kevin-brand-logo` (`filter: invert(1) !important`) and secondary labels (`.text-secondary`) step to `#4a4848` for crisp contrast on `#f4f4f3`. On desktop, a subtle radial glow (`#mouse-glow`) follows pointer movement.

For **Admin Login** (`Login.html` & `LoginMobile.html`), the screen uses minimal auth framing over the `64px` structural grid with only a floating circular `#theme-toggle` at top-right (no public navigation or back-to-home link). Desktop Login locks its shell to `min(100vh, 608px)` (`9.5` grid squares, scroll disabled) so the centered `.login-card` stays vertically centered at `100%` zoom and when zoomed out. Form inputs inside `.login-form-inner` use `px-gutter-xs -mx-gutter-xs` with `focus:ring-0 focus:border-primary focus-visible:ring-2 focus-visible:ring-primary` so the focus ring never clips or forms a double border.

For **Welcome Intro** (`Welcome.html` `1280x608` & `WelcomeMobile.html` `390x884`), the standalone intro matches Admin Login's exact viewport dimensions and `50% 50%` center. `#welcome-intro` (`z-index: 10`) renders over a dark obsidian water surface (`.intro-water-surface` on `#0E0E0E`), layered beneath the expanding `#main-preview` (`z-index: 20`) and concentric ripple overlay (`#intro-ripple-layer` at `z-index: 30`), with a top-right **Replay Intro** / **Replay** pill (`#replay-intro`) and `#theme-toggle`.

For **Admin Dashboard** (`AdminDashboard.html` & `AdminDashboardMobile.html`), the authenticated shell uses a `256px` collapsible sidebar (`data-accordion-btn`) on Desktop and a sticky top bar + slide-down navigation drawer on Mobile, switching between 13 views (`dashboard`, `hero`, `services`, `projects`, `experience`, `certifications`, `tools`, `contact`, `traffic`, `feedback`, `clicks`, `media`, `settings`) over `surface` (`#141313`) cards and `surface-container-low` (`#1C1B1C`) inputs. A shared `#content-modal` adapts dynamically per section (including **Link Website / Live Demo**, **Link Repositori GitHub**, and `.html`/image preview upload for **Projects**), while every list item supports **Tayang/Draf**, **Edit**, and **Hapus**. Public **Home** screens (`Home.html` & `HomeMobile.html`) contain no in-page admin modal; clicking a clean project card opens `#project-viewer-modal`, which switches automatically between a **Mini Browser** live preview (reading the configured Admin `demo_url` / HTML preview into a sandboxed `<iframe sandbox="allow-scripts">` with address bar, reload, and open-in-new-tab controls) and a multi-image **Slide Viewer** (prev/next, dots, counter).

## Shapes

Cards and structural containers use crisp `12px`–`16px` corners, while navigation bars, language switches, filter tabs, and primary CTA buttons use full pill radii (`9999px`) to contrast with the rectilinear grid.

```yaml
rounded:
  sm: 6px
  DEFAULT: 10px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Interactions are crisp and mechanical. Hover states on cards, pills, and buttons transition border color, surface tone, or `transform` within `150ms`. Horizontal capability and project tracks (`[data-wheel-scroll-x]`) use smooth inertia scrolling with an ambient motion-blur layer strictly **behind** the cards (`z-0` + `backdrop-filter`) so foreground typography stays sharp. Cursor states follow semantic intent (`default` on static surfaces, `pointer` on interactive controls, `grab`/`grabbing` on horizontal tracks). Modal overlays enter with a `220ms` decelerating curve, and theme switching uses a circular View Transitions reveal. On Home screens, a floating `scroll-to-top` pill (`Kembali ke Atas`) reveals smoothly when the user reaches the bottom of the page, while About screens include a simple `Kembali ke Home` pill button above the hero split. On Login screens, `.login-card` uses a `650ms` spring reveal (`cubic-bezier(0.75, -0.4, 0.27, 1.55)`) that floats the brand logo (`.login-logo-anim`), expands the `IDENTIFY` / `SECURITY` form on hover/click, and collapses cleanly when clicking outside or on the welcome header.

On **Welcome Intro** (`Welcome.html` & `WelcomeMobile.html`), a single continuous GPU-composited `.is-playing` timeline runs from `50% 50%`:
1. `.intro-logo-wrap` shrinks straight into center `50% 50%` (`logoToDot`, `1.12s`) and morphs into a top-down spherical water-bead dot (`.intro-water-dot`, `14px × 14px`, radial specular highlight) falling away along the Z-axis (`waterDotFall`: `scale(1.15)` → `scale(0.42)`, without side-view `translateY`).
2. At `1.02s` impact, `.intro-dark-spread` (`#0E0E0E` / `#141313` / `#1C1B1C`, `1.45s`) and 3 concentric water ripple rings (`.intro-water-ripple-1/2/3`, staggered at `1.02s`, `1.16s`, `1.32s`) expand from `50% 50%`, while `#main-preview` opens inside the spreading dark circle via `liquidReveal` (`clip-path: circle(0% → 130% at 50% 50%)`, `blur(12px → 0px)`, `scale(1.035 → 1)`, `1.45s`) and `.hero-reveal-stage` settles (`heroSettle`).
3. Clicking `#welcome-intro` skips immediately to the revealed state, `#replay-intro` restarts the timeline, and `prefers-reduced-motion: reduce` bypasses the animation cleanly.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
  welcome-logo-to-dot:
    duration: 1120ms
    delay: 0ms
    timingFunction: cubic-bezier(0.32, 0, 0.24, 1)
  welcome-liquid-reveal:
    duration: 1450ms
    delay: 1020ms
    timingFunction: cubic-bezier(0.16, 1, 0.3, 1)
  welcome-ripple-expand:
    duration: 1550ms
    delay: 1020ms
    timingFunction: cubic-bezier(0.16, 1, 0.3, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Direct, grounded, and factual. State what Kevin does and has built without hype, buzzwords, or fabricated metrics.
- **Bilingual parity:** Every public-facing string supports Indonesian (`ID`) and English (`EN`), toggled seamlessly from the top navigation pill.
- **Action labels:** Use clear verb phrases (`Hubungi Saya` / `Let's Talk`, `Lihat Karya` / `View Projects`, `Buka Demo` / `Open Demo`, `Lihat Kode` / `View Code`, `Kembali ke Home` / `Back to Home`, `Kembali ke Atas`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Modal** → `@components/modal.html` — `modal-standard`, `modal-alert`, `modal-drawer`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
