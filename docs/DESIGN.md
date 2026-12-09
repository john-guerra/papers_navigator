---
version: alpha
name: Papers Navigator — Proceedings
description: >-
  Visual identity and UX guidelines for the Papers Navigator, a reusable
  conference paper explorer (first target IEEE VIS 2026). Editorial, warm
  paper, serif titles, one oxblood accent. Light is the default theme; dark is
  a selected variant (tokens prefixed `dark-`).
colors:
  # Light (default)
  primary: "#903129" # oxblood accent: primary action, selected state, similarity
  on-primary: "#fbf8f1"
  primary-hover: "#78231d"
  primary-container: "#ffe4e0" # soft accent: conflict notes, selected rows
  on-primary-container: "#241e1a"
  background: "#fcf9f3" # warm paper
  surface: "#fffdfa" # nav, popovers, cards
  surface-sunken: "#f6efe1" # active facet, highlighted text, hover
  surface-hover: "#ece7df"
  on-surface: "#241e1a" # ink
  on-surface-muted: "#605954" # secondary text; also control outlines (>= 3:1)
  outline: "#d8d3cc" # hairline rules, decorative only (1.4:1)
  focus: "#1f74bf" # focus ring, the only blue in the UI
  # Data visualization (light)
  viz-similarity-1: "#c37b71" # weakest still-matching paper (the "oxblood" similarity scheme)
  viz-similarity-2: "#a7463d"
  viz-similarity-3: "#75201a" # strongest match
  viz-reliability-1: "#a3b0dc" # most reliable paper (map neighborhood preserved)
  viz-reliability-2: "#5f74bf"
  viz-reliability-3: "#28377a" # least reliable; also the distortion overlay fill
  viz-dim: "#e1ddd8" # filtered-out / outside brush
  viz-neutral: "#605954" # points when no query and no color-by
  viz-followed-ring: "#241e1a" # "in My Papers" ring
  viz-cat-1: "#2a78d6"
  viz-cat-2: "#eb6834"
  viz-cat-3: "#1baf7a"
  viz-cat-4: "#eda100"
  viz-cat-5: "#e87ba4"
  viz-cat-6: "#008300"
  viz-cat-7: "#6250d6"
  viz-cat-8: "#e34948"
  viz-cat-9: "#00a3b5"
  viz-cat-10: "#8a5a00"
  viz-cat-other: "#c9c3bb"
  # Type pill caps (#199): the official program's hues, muted; decorative, the label is ink
  type-full: "#5b7fae" # Full, TVCG, CG&A
  type-short: "#5e9e93"
  type-arts: "#c4655a" # VIS Arts Program
  type-other: "#a9a39b" # workshop, poster, challenge, talk
  type-tvcg: "#689c62" # Live session color: TVCG
  type-cga: "#a89139" # Live session color: CG&A; tutorials
  type-workshop: "#9d755d" # Live session color: workshop papers and sessions
  type-poster: "#b279a2" # Live session color: posters; panels
  type-challenge: "#6e7583" # Live session color: challenge contributions
  type-talk: "#c08251" # Live session color: keynotes & VISions; Practitioner Summit
  type-plenary: "#7b4a2a" # Live session color: plenaries (kept darker than workshop)
  type-meetup: "#c37b81" # Live session color: meetups
  # Dark (selected variant)
  dark-primary: "#eb8373"
  dark-on-primary: "#16100f"
  dark-primary-hover: "#fb9989"
  dark-primary-container: "#492924"
  dark-on-primary-container: "#eeebe5"
  dark-background: "#181512"
  dark-surface: "#221f1b"
  dark-surface-sunken: "#2d2823"
  dark-surface-hover: "#312d28"
  dark-on-surface: "#eeebe5"
  dark-on-surface-muted: "#aeaaa4"
  dark-outline: "#413c38"
  dark-focus: "#70b3f7"
  dark-viz-similarity-1: "#975348"
  dark-viz-similarity-2: "#da7464"
  dark-viz-similarity-3: "#ffa99a"
  dark-viz-reliability-1: "#3d4a80"
  dark-viz-reliability-2: "#6f84cf"
  dark-viz-reliability-3: "#b4c3ff"
  dark-viz-dim: "#3b3734"
  dark-viz-neutral: "#aeaaa4"
  dark-viz-followed-ring: "#eeebe5"
  dark-viz-cat-1: "#3987e5"
  dark-viz-cat-2: "#d95926"
  dark-viz-cat-3: "#199e70"
  dark-viz-cat-4: "#c98500"
  dark-viz-cat-5: "#d55181"
  dark-viz-cat-6: "#008300"
  dark-viz-cat-7: "#9085e9"
  dark-viz-cat-8: "#e66767"
  dark-viz-cat-9: "#00a3b5"
  dark-viz-cat-10: "#a8762a"
  dark-viz-cat-other: "#5a554f"
  dark-type-full: "#7f9fcc"
  dark-type-short: "#7fbcb1"
  dark-type-arts: "#e0857a"
  dark-type-other: "#6f6a64"
  dark-type-tvcg: "#89bb83"
  dark-type-cga: "#c6b062"
  dark-type-workshop: "#bb947d"
  dark-type-poster: "#d099c0"
  dark-type-challenge: "#8c92a0"
  dark-type-talk: "#dea275"
  dark-type-plenary: "#a47455"
  dark-type-meetup: "#e19ba1"
typography:
  display: # page titles ("My Papers"), room name on the Now card
    fontFamily: Newsreader
    fontSize: 1.75rem
    fontWeight: 500
    lineHeight: 1.1
    letterSpacing: -0.01em
  room: # room name in the Now card
    fontFamily: Newsreader
    fontSize: 1.875rem
    fontWeight: 500
    lineHeight: 1.05
    letterSpacing: -0.015em
  headline: # section heads ("Matching papers"), italic in use
    fontFamily: Newsreader
    fontSize: 1.25rem
    fontWeight: 500
    lineHeight: 1.2
  search: # the search field text, italic in use
    fontFamily: Newsreader
    fontSize: 1.375rem
    fontWeight: 400
    lineHeight: 1.2
  title-paper: # paper titles in lists
    fontFamily: Newsreader
    fontSize: 1.0625rem
    fontWeight: 500
    lineHeight: 1.3
  brand:
    fontFamily: Newsreader
    fontSize: 1.1875rem
    fontWeight: 500
    lineHeight: 1
  body-md:
    fontFamily: Source Sans 3
    fontSize: 0.9375rem
    fontWeight: 400
    lineHeight: 1.5
  body-sm: # authors, abstracts in lists
    fontFamily: Source Sans 3
    fontSize: 0.8125rem
    fontWeight: 400
    lineHeight: 1.45
  label-md: # buttons, tabs, chips
    fontFamily: Source Sans 3
    fontSize: 0.8125rem
    fontWeight: 500
    lineHeight: 1.2
  label-caps: # group headers in popovers, "NOW · UNTIL 09:30"
    fontFamily: Source Sans 3
    fontSize: 0.6875rem
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: 0.08em
  meta: # type · room · time line; counts
    fontFamily: Source Sans 3
    fontSize: 0.78125rem
    fontWeight: 400
    lineHeight: 1.3
    fontFeature: '"tnum" 1'
rounded:
  none: 0px
  sm: 3px # buttons, segmented controls, inputs with a box
  md: 6px # popovers, cards, the Now card
  lg: 12px # bottom sheets (top corners only)
  full: 9999px # chips, badges, follow toggle, map marks
spacing:
  base: 4px
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px # phone side gutter
  xl: 24px # list column padding
  2xl: 28px # desktop page gutter
  3xl: 40px
  touch: 44px # minimum hit target on phones
components:
  nav-bar:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface-muted}"
    typography: "{typography.label-md}"
    height: 56px
    padding: 0 28px
  nav-tab-active:
    textColor: "{colors.on-surface}"
  tab-bar:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface-muted}"
    typography: "{typography.label-md}"
    height: 56px
  badge-my-papers:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.meta}"
    rounded: "{rounded.full}"
    height: 20px
    padding: 0 6px
  search-field:
    backgroundColor: "{colors.background}"
    textColor: "{colors.on-surface}"
    typography: "{typography.search}"
    rounded: "{rounded.none}"
    height: 44px
  relevance-segment:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface-muted}"
    typography: "{typography.label-md}"
    rounded: "{rounded.sm}"
    height: 40px
    padding: 0 14px
  relevance-segment-selected:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
  segmented-control: # Now / Next · Itinerary, Appearance, Motion, Speed: like the relevance control
    backgroundColor: "{colors.background}"
    textColor: "{colors.on-surface}"
    typography: "{typography.label-md}"
    rounded: "{rounded.sm}"
    height: 36px
    padding: 0 12px
  select:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    typography: "{typography.label-md}"
    rounded: "{rounded.sm}"
    height: 34px
    padding: 0 28px 0 10px
  checkbox:
    backgroundColor: "{colors.background}"
    rounded: "{rounded.sm}"
    size: 16px
  checkbox-checked:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
  chip:
    backgroundColor: "{colors.background}"
    textColor: "{colors.on-surface}"
    typography: "{typography.label-md}"
    rounded: "{rounded.full}"
    height: 28px
    padding: 0 6px 0 10px
  facet-button:
    backgroundColor: "{colors.background}"
    textColor: "{colors.on-surface}"
    typography: "{typography.label-md}"
    rounded: "{rounded.sm}"
    height: 30px
    padding: 0 10px
  facet-button-active:
    backgroundColor: "{colors.surface-sunken}"
    textColor: "{colors.on-surface}"
  facet-button-open:
    backgroundColor: "{colors.on-surface}"
    textColor: "{colors.background}"
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label-md}"
    rounded: "{rounded.sm}"
    height: 34px
    padding: 0 14px
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    typography: "{typography.label-md}"
    rounded: "{rounded.sm}"
    height: 34px
    padding: 0 12px
  button-text:
    backgroundColor: "{colors.background}"
    textColor: "{colors.primary}"
    typography: "{typography.label-md}"
  follow-toggle:
    backgroundColor: "{colors.background}"
    textColor: "{colors.on-surface}"
    typography: "{typography.label-md}"
    rounded: "{rounded.full}"
    height: 28px
    padding: 0 10px 0 4px
  popover:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.md}"
  bottom-sheet:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.lg}"
  paper-row:
    backgroundColor: "{colors.background}"
    textColor: "{colors.on-surface}"
    typography: "{typography.title-paper}"
    padding: 14px 0
  now-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.md}"
    padding: 16px
  conflict-note:
    backgroundColor: "{colors.primary-container}"
    textColor: "{colors.on-primary-container}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.sm}"
    padding: 8px 10px
  toast:
    backgroundColor: "{colors.on-surface}"
    textColor: "{colors.background}"
    typography: "{typography.label-md}"
    rounded: "{rounded.sm}"
    padding: 10px 14px
  footer:
    backgroundColor: "{colors.background}"
    textColor: "{colors.on-surface-muted}"
    typography: "{typography.meta}"
    padding: 12px 0 16px
---

# Papers Navigator — Design

Status: approved direction **A · Proceedings** (2026-10-29). Mockups: [Claude Design project](https://claude.ai/design/p/6ae09146-78b7-466f-9d56-e58c61ca6faa?file=Directions.dc.html) (directions) and [filters](https://claude.ai/design/p/6ae09146-78b7-466f-9d56-e58c61ca6faa?file=A+Filters.dc.html).

This file follows the [DESIGN.md format](https://github.com/google-labs-code/design.md): the YAML front matter holds the **normative tokens**; the sections below explain how to apply them. After the standard sections come project-specific ones (Vocabulary, Interaction & State, Data Visualization, Emoji, Mobile, Accessibility, Building UI). What to build lives in the PRD (`docs/prd/2026-10-29-papers-navigator-prd.md`); story IDs like US4.3 refer to it.

Check this file with `npx @google/design.md lint docs/DESIGN.md`.

**Scope and authority.** This file describes the target look and behavior; it is built incrementally through the GitHub issues (AGENTS.md → Workflow), not in one pass. Where the mockups and this file disagree, this file wins; the mockups are illustrative. Where this file and the PRD disagree on _what_ to build, the PRD wins and this file gets fixed. Decisions are logged at the end.

## Overview

The Papers Navigator helps a conference attendee find the papers they care about, keep a personal list, and know which room to be in, on a laptop while planning and on a phone at the venue.

**Feel: a well-typeset proceedings volume that happens to be interactive.** Clean, elegant, with a research appeal; never a SaaS dashboard. Warm paper background, ink text, serif for anything you _read_ (titles, rooms, headings, the search query), a quiet sans for anything you _operate_ (buttons, labels, counts). One accent color, oxblood, carries meaning and nothing else. Hairline rules instead of boxes. Generous whitespace, but dense where scanning matters (lists, itineraries).

**It must be particularly easy to use.** A first-time visitor understands the page in five seconds; an attendee between talks gets the room in two.

### Design principles

Every UI decision should be traceable to one of these. When a PR breaks one, it says which and why.

1. **One concept, one mark.** A concept looks the same everywhere it appears. "In My Papers" is a ring on the map, a filled ring toggle in lists, and a count badge in the nav, never a color, never three different labels. Similarity is the map's similarity scheme (default `brownbluegreen`), nothing else is. (Consistency; Norman.)
2. **No hidden state.** Every constraint narrowing what you see is visible on screen and removable in one click: the query, the relevance level, each facet, the map brush. If the list shows 12 of 283, the page says why. (Visibility of system status; Nielsen #1.)
3. **Overview first, zoom and filter, then details on demand.** The map gives the landscape; search, relevance and facets narrow it; a paper opens for details. (Shneiderman's mantra.)
4. **Recognition over recall.** Offer what exists instead of asking people to remember it: counted facet lists, example queries, autocomplete. (Nielsen #6.)
5. **Make actions reversible instead of asking for confirmation.** Prefer Undo after the fact over "Are you sure?". The only confirmations are inline two-step ones for destroying a list (Replace). (Nielsen #3, #5.)
6. **Say exactly what an action will do.** Buttons carry their count and target: "Add 96 to My Papers", "3 already there". A count on a button always equals what is listed. (US4.3.)
7. **Data-ink first.** Chrome recedes: hairlines, muted labels, no decorative color, no gradients, no shadows except on floating layers. Ink goes to papers and data. (Tufte.)
8. **The conference clock is the truth.** Times and days are always in the conference timezone, labelled (ET), never the device's.
9. **Phone is a first-class target, not a fallback.** Full feature set on a 400px screen (Q2), with a layout designed for it, not squeezed.
10. **Fast perceived performance.** Map visible in ~2 s; controls that depend on the model show a loading state, never a broken one (Q1).

## Colors

Tokens are in the front matter. Rules:

- **Oxblood (`primary`) is reserved for meaning:** the one primary action on a screen, the selected state (relevance segment, follow toggle, active "Now"), the oxblood similarity scheme when chosen, and the My Papers badge. Never decoration, never headings, never borders.
- **Ink (`on-surface`) for content, muted (`on-surface-muted`) for metadata.** Muted is also the outline for interactive controls that need a visible boundary (checkboxes, unchecked toggles), since it clears 3:1. `outline` (1.4:1) is for decorative hairlines only.
- **`surface-sunken`** marks "active but not primary": an applied facet button, matched text in suggestions, a hovered row.
- **`primary-container`** is for notes that need attention without alarm: schedule conflicts, "new since last update".
- **Focus is blue (`focus`)**, the only blue in the UI, so keyboard focus is never confused with selection. One exception: the muted `type-full` cap of the type pill (#199), a 5px decorative cap that echoes the official program, never an outline or ring.
- **Status colors are not part of this palette.** The app has no good/warning/error states beyond conflicts; those use `primary-container` plus a ⚠ marker and text, never color alone.
- **Dark theme** is a selected variant, not an automatic inversion: use the `dark-*` tokens. An **Appearance toggle (Auto · Light · Dark)** is OK and lives only in Options (Explore); other pages follow the saved choice and show no control: Auto follows `prefers-color-scheme`, Light/Dark force a theme via `data-theme` on `<html>`, remembered per browser and applied before first paint. Light is the default and the reference for screenshots.
- Text contrast (WCAG): ink on paper 15.7:1, muted on paper 6.5:1, on-primary on primary 7.5:1; dark: 15.3, 7.9, 7.2. All AA.

## Typography

- **Newsreader** (serif, optical sizes) for what you read: paper titles, room names, page and section headings, the search query, the brand. Section heads and the query are set in _italic_.
- **Source Sans 3** for what you operate: buttons, tabs, chips, labels, authors, metadata, counts.
- **Numbers are tabular** (`font-feature-settings: "tnum"`) wherever they align or update: counts, times, scores.
- Self-host both (`src/fonts/`, generated by `scripts/fonts.js` from `@fontsource-variable`), never Google Fonts (it sees every visitor's IP); `font-display: swap`, subset by `unicode-range`; fall back to Georgia / system-ui.
- Paper titles wrap with `text-wrap: pretty`; never truncate a title with ellipsis (one exception: the floating Nearest neighbours card's rows, see Interaction & State → Nearest neighbours). Author lists and abstracts may clamp to 2–4 lines with a "more" toggle, **never an inner scroll box**.
- Uppercase only for `label-caps` (popover group headers, card kickers), always letter-spaced.
- Measure: running text (abstracts) max 70ch.

## Layout

- **Breakpoints:** phone `< 640px`, tablet `640–1023px`, desktop `≥ 1024px`. Test at 400×860 and 1600×1000 (AGENTS.md). Stylesheets write them as `(max-width: 639.98px)` and `(max-width: 1023.98px)` (no other widths; a test checks), JS uses `PHONE_QUERY` / `STACKED_QUERY` from `src/lib/breakpoints.js` (plus `SPLIT_MIN_HEIGHT`, 600px, for the split screen, checked in JS, not as a media query). Explore stacks controls, map and list below 1024px, and splits the screen there when the window is tall enough (see Explore, phone); phone-only changes (Filters sheet, Select region, bottom tab bar, 16px gutter) start below 640px.
- **Gutters:** 28px desktop, 16px phone. Spacing comes from the 4px scale in the tokens; don't invent values.
- **Explore, desktop:** nav (56px) → intro (a `<details>` open on a first visit; closing it, or opening it again, is remembered on the device, and the head script folds it before the first paint so it never flashes open; #174) → controls band (search + relevance, then the facet strip) → body split **7fr map / 5fr list**, separated by a hairline. The side column (controls + map, one `.explore-side` wrapper) is sticky (under the nav, 12px gap) when both fit in the viewport: the search field, facets, chips and relevance stay in view with the map while the list scrolls (#142). To fit, the map gives up height for the controls, down to 480px (or its own width-based height, if smaller); if even that doesn't fit, only the map is sticky and the controls scroll away (the wrapper then has no box). The controls' height is read only when the map is built anyway (never watched), without what comes and goes: open panels (My research, Watch), the chips row and the model status line, with 48px kept for one chips or status line; so a region chip appearing mid-drag, or a panel opening, never redraws the map. The column is not a scroll box, so facet popovers float over the list; only while a panel is open, when it can outgrow the viewport, does it scroll on its own (#146), so the map's bottom stays reachable. Only on this two-column layout: below 1024px controls, map and list stack and scroll with the page (or split the screen, see Explore, phone). The map's height comes from `src/lib/mapSize.js` (3/4 of its width, 320–620px, and never taller than the viewport minus the nav, title, controls and the open intro, #174); the Nearest neighbours card floats over the map's corner here, so the column never grows; only a window too short for the 240px minimum makes the map column scroll on its own.
- **Explore page title:** the page's `<h1>` ("IEEE VIS 2026 Papers") is visually hidden (`sr-only`, #148): the nav already names the site, and the space goes to the map. It stays for screen readers, the document outline and the focus fallback when paper details close. Other pages keep a visible h1.
- **Explore, phone:** nav → intro (open on a first visit, remembered once closed, as on desktop) → search (with My research and Watch beside it) → one "Filters (n)" button → chips → relevance → the map's caption ("283 papers · visual analytics", cut with … if long; it replaces the chart title on phones) beside "Hide map" and "Select region" on one row → **map** (visible by default, "Hide map" tucks it away; decision 8) → list. Everything above the map is kept short so the map starts high (closed, the intro is one line). The map never captures page scrolling (see Mobile & At the venue). **Split screen** (#144 phones, #158 the whole stacked range below 1024px: tablets, half-screen windows; at least 600px tall, shorter windows and landscape phones keep the stacked layout; class `split-screen` on the layout): once scrolled to it, the map sticks under the nav in the top half and the list scrolls in the bottom half. Whether the page splits, and the map's height (45% of what the nav, and on phones the bottom tab bar, leave; at least 220px, at most 420px or, on a wider window, the stacked map's own 3/4 of its width up to 620px, so a tablet's map isn't a flat strip), are decided in JS when the page becomes a stacked layout, crosses 640px (the tab bar comes or goes) or the device turns (read again on the first resize within a second of the turn, since iOS Safari turns before it resizes; #146), never on any other resize and never with a min-height media query: the toolbar and the on-screen keyboard change the height while scrolling and typing, and must not switch the split or redraw the map. Devices with a mouse (`(hover: hover) and (pointer: fine)`: no on-screen keyboard or collapsing toolbar) also re-decide 200ms after a window resize ends, so a laptop window shrunk below 600px goes back to the stacked layout and one grown taller splits (#159 review). When the map sticks, an open facet popover closes, since the facet strip scrolls away under the nav. Until the map sticks its controls row (Color by, labels) stays under it, so the map starts as high as on the stacked layout; once stuck the row moves above the map and the section shifts up by its height (rechecked on scroll and whenever what's above the map changes height; a transform, so the map stays put and nothing in the flow moves), hidden under the nav and invisible (no keyboard focus); the list's sticky header sits right under the map; the Nearest neighbours card floats over the map's corner (collapsed on these short maps) instead of growing the stuck section. List → map linking is on here, with its reading line in the list's half (72% of the viewport). Swipes on the map still scroll on phones (the list moves under it); "Hide map" (phones only) gives the list the whole screen. From 640px the hidden controls row is the full one (Color by, labels, legend notes) and the facet strip above the map simply scrolls away.
- **Phone navigation:** below 640px the nav's links move to a **bottom tab bar** on every page (see Nav bar); the top bar keeps the brand and ⚙ Options. Pages leave room for it (`body` padding, toasts above it, except while a layer that covers it is open: details panel, Options drawer, Filters sheet).
- **My Papers, phone and tablet:** title → Now / Next · Itinerary segmented control and Show filter → list tools (Share, Export, Import, Clear My Papers) → Now / Next or the itinerary → Watching → Recommended papers → All my papers, one column. Watching and Recommended papers fold under their headings (#160): each heading is a disclosure button (the details chevron, then the title; Watching adds a muted count of its watches, "Watching 2", heard as "Watching (2 watches)"; the chevron is silent; 44px tall, `aria-expanded`), collapsed until opened; what you open is remembered on this device (`papersNavigator:openSections`), and applied before the page draws (a head script writes `<html data-open-sections>`, which the CSS folds by), so nothing flashes open on load (#162). All my papers is then a short scroll away. The itinerary and All my papers never fold, and desktop's side column has no buttons; crossing the breakpoint with a toggle focused leaves focus on its heading (`src/components/collapsibleSections.js`).
- **My Papers, desktop:** two columns, separated by a hairline. **Main** (fluid): the segmented control and Show filter, the itinerary by day (tabs) with slots as rows (or Now / Next), then All my papers. **Side column** (300–360px): list tools (Share / Send to my phone, Export JSON, Import JSON, Restore previous list, Clear My Papers), Watching (the rules), Recommended papers ✨. The sections move between columns in the DOM (`src/components/myPapersLayout.js`), not with CSS `order`, so reading and focus order match the screen.
- No horizontal page scroll at any width. Rows of sibling controls use flex/grid with `gap`, never margins between inline elements.

## Elevation & Depth

The page is flat paper. Structure comes from hairlines (`outline`) and whitespace, not boxes or shadows.

- **Level 0** (everything on the page): no shadow.
- **Level 1** (floating layers only: popovers, autocomplete, bottom sheets, toasts): `0 12px 32px -12px rgb(36 30 26 / .28), 0 2px 6px -2px rgb(36 30 26 / .12)`; in dark, `0 12px 32px -12px rgb(0 0 0 / .6), 0 2px 6px -2px rgb(0 0 0 / .4)`. Use `var(--elevation-1)`, never a hand-written shadow, so dark gets its own.
- The Now card is distinguished by a 1.5px ink border, not a shadow.
- No glassmorphism, no blur.

## Shapes

- Controls: `rounded.sm` (3px). Popovers and cards: `rounded.md` (6px). Sheets: `rounded.lg` on the top corners.
- Pills (`rounded.full`) only for chips, the badge, the follow toggle and map marks.
- The search field is an underline (1.5px ink), not a box, on desktop and phone.
- No left-border accent stripes on cards.

## Components

Visual specs; tokens in the front matter. Behavior in _Interaction & State_.

- **Nav bar.** Brand (Newsreader) + conference name in `label-caps` muted; tabs Explore · My Papers · Researchers · About with **badge-my-papers** showing the list size on every page (US4.4). Active tab: ink text with a 2px ink underline (`aria-current="page"`).
- **Tab bar (phones).** Below 640px, the nav's four links (Explore · My Papers · Researchers · About, same badge) sit in a bar fixed to the bottom of the screen: `surface`, `outline` hairline on top, four equal cells, each a 56px-tall target, padded by `env(safe-area-inset-*)` (the head adds `viewport-fit=cover`). Current page: ink text with a 2px ink bar on the top edge. It replaces the ☰ menu (gone). Floating layers that cover the page (details panel, Options drawer, Filters sheet) also cover the tab bar.
- **Search field.** Newsreader italic, underline only, an example search as the placeholder. A muted ✕ at its right end (shown only while it has text, "Clear search") empties it; a search gets no chip (#128). It starts with the conference's default search (an example chip, listed first) only on a first visit: after that, with the last search on this device (a cleared one too; localStorage, never sent), unless the link names a search or My research is on (#174). The model loads after the program is on screen (#120) and the field works meanwhile: one muted line under it says what the list shows, "⏳ Loading the language model… showing the full program; results will be ranked by meaning when it's ready", or with a search "…showing keyword matches until the model is ready" (a case- and accent-insensitive word match on title, keywords and abstract; no relevance control, no score on the map; the map keeps the matches in their color and draws the rest in `viz-dim`, like papers below the relevance level, with "● 12 keyword matches" under the map instead of the similarity ramp (#125); the dot only while the map has no Color by). When the model arrives the ranking switches to meaning in place (facets, map region, pinned neighbours and paper details stay) and an aria-live line says "Ranked by meaning". If it fails: "Search by meaning is unavailable offline — showing the full program" (or "…keyword matches"; "unavailable (the language model failed to load)" when online), retried when back online or a minute later. Never a spinner over the map; no query marker until it's ready.
- **Relevance control.** Segmented control _Strong n · Good n · Loose n · All n_ with counts (#183: "Loose", not "Weak", which read as a verdict on the papers; the key stays `weak` in values, URLs, stored rules and share links so saved state keeps working); selected segment is `primary`. Replaces the score histogram in the default UI (the histogram may live in an advanced view). A visible label comes first (#176), "Match to your search:" ("Match to your research:" while My research ranks), in muted `label-md`; it names the group (`aria-labelledby`, no separate `aria-label`, so it is announced once), and on phones the control fits in one row (#183): the visible label shortens to "Match" (`aria-hidden`; the full label stays the group's name, visually hidden), the ⓘ's 44px hit area overlaps its neighbours (negative margins, no hover disc) and segments use 6px side padding (still 44px tall, counts visible). Measured with 3-digit counts: 254px of segments, fits a 360px screen; narrower screens wrap back to two rows, never scroll sideways. Then an ⓘ toggletip, "About the match levels": _How closely each paper's title and abstract match your search by meaning, not how good the paper is._ **Strong** ≥ 45%: the closest matches · **Good** ≥ 30%: clearly related · **Loose** ≥ 20%: loosely related · **All**: every paper, closest first. The cuts are the current search's or My research's (they differ: My research's come from the score distribution), read when the ⓘ opens and rounded like the % next to each paper (#183). Each segment has a `title` hint: "The closest matches to your search", "Clearly related to your search", "Loosely related to your search", "Every paper, closest first". Without the label, "Loose 76" could still read as a verdict on the papers.
- **Toggletip.** A short explanation behind a small ⓘ (`src/components/toggletip.js`): a 16px muted outline circle with a serif italic "i", in a 28px hit area (44px on phones and touch). Opens on click, tap or Enter/Space, never on hover alone; the button has an `aria-label` naming the topic ("About the match levels"), `aria-expanded` and `aria-controls`. The bubble is written into a polite live region (`role="status"`, always in the page, empty while closed), so screen readers announce it when it opens. Bubble: `surface`, `outline` border, `rounded.md`, `var(--elevation-1)`, `body-sm`, at most 24rem wide, floating under its container (the caller sets `position: relative`) above the map and facet popovers. Escape (marked handled, so it closes only the toggletip), a press outside it, keyboard focus moving elsewhere, or the ⓘ again close it. Plain text only, nothing focusable inside; use it for definitions, not for actions.
- **Facet strip.** A row of **facet buttons** under the search: `Type: Main tracks ▾ · Author ▾ · Institution ▾ · Keyword ▾ · Session ▾ │ Clear all` plus **Day** (Mon Nov 9 … in the conference timezone; a paper without its own time uses its session's start, as workshops, posters and challenges have none; URL `day=YYYY-MM-DD`) after Type, and **Award** (🏆 Best · 🏅 Honorable mention · 🎖️ Other award, grouping the program's many award names; URL `award=best|honorable|other`), both #199. A facet with a value shows it in the button ("Institution: Northeastern +1") on `surface-sunken`, with a ✕ that clears that facet, so **an active facet button is the chip for that facet**; the open facet is inverted (ink background). Each opens a **popover**: a search input (underline), a `label-caps` header ("Among matching papers"), rows of _checkbox · name · scent bar · count · row action (Watch)_, and a footer ("Show all 513"). Counts are crossfilter-style (computed with every other constraint applied). On phones the strip collapses into one "Filters (n)" button opening a bottom sheet with the facets stacked. The facet strip is a reactive widget; its API is specified in its own issue, not here.
- **Chips.** For constraints not in the facet strip and not visible elsewhere (My research, map region): label in muted + value in ink + ✕. Pill, transparent with an `outline` border. Followed by "Clear all" as a text button. **Clear all** here empties the search (like the field's ✕; the default search is for first visits only, and the cleared search is remembered) and the map region; the facet strip's Clear all goes back to Main tracks and hides there. After both, the fragment is just `#q=`.
- **Segmented control.** A row of buttons in one `outline` box, the selected one `primary` (`aria-pressed`, in a labelled `role="group"`): the relevance control, My Papers' _Now / Next · Itinerary_, Appearance, Motion and Speed. Use it instead of radios when there are 2–4 options; `src/widgets/segmentedControl.js` is the reactive widget (`.value` + `input`).
- **Select.** A native `<select>` (keyboard, screen readers and the platform's option list stay) drawn like a secondary button: `surface`, muted outline, `rounded.sm`, 34px, a muted chevron on the right. For 5+ options or dynamic lists (Color by, Projection, Show: reasons, Sort by, Watch type). The label sits beside it in muted `label-md`.
- **Checkbox.** A native checkbox drawn as a 16px box with a muted outline; checked = `primary` fill with an `on-primary` check. Its label is part of the hit area (Topic labels, Animation switches, Advanced options).
- **Moving everything between devices** (two-way transfer; `src/components/sendToDevice.js`, `transferImport.js`, `importHistory.js`, `src/lib/sync/`). In My Papers' list tools: **Send to my other device** (the share sheet with the file, else a download), **Copy for my other device** (the file's text to the clipboard) and **Paste from my other device**, beside Export JSON / Import JSON; a status line under them speaks the result (`role="status"`). On a laptop My Papers is a drop target: dragging a .json file over it outlines it (`.drop-target`) and a drop imports it; a picked file, a drop and pasted text share one path. The **import screen** shows a summary first (what is new, changed or removed, in plain counts), then one row per clash (the same item changed on both devices: one labelled line per device, "iPhone: …" / "Mac: …", long notes clamped with Show all; a watch shows its level and threshold, and a My research topic the opening of its first abstract with Show all) with a button per side ("Keep <device>'s", named for each device) and **Keep both** (notes), **Use the newest for all** (only with 2+ clashes; it keeps both note texts, and this device's My research topic) and **Skip these for now** (leaves them for later; nothing is lost), then Apply and Cancel. Nothing changes until Apply; if the data here changed meanwhile the summary is shown again with a note. After applying, the screen says what changed and offers **Undo this import** (7 days, also after a reload; changes edited since are left alone and counted; after undoing it says "Importing the file from <device> again will apply these changes again."). File values without a version record are left out and counted in the summary ("n items couldn't be matched; they were left out."). A backup made on this same device offers **Restore this backup** (inline confirm, saved first) or **Merge**. If this browser's storage is full: "Couldn't import: this browser's storage is full. Nothing was changed." (and the same for undo and restore; a partial apply names the items that stay as they were). Below, **Restore data from before…** lists the copies saved before the last 3 imports, kept 14 days ("Restore data from before importing …, 14:02"), each with an inline confirm, and **Delete saved copies** (inline confirm) removes them and the undo record. A file dropped elsewhere on My Papers isn't opened by the browser; the status says "Drop the file on the My Papers data area." **Send to my other device** (a download or a completed share) counts as a backup for the backup reminder; **Copy for my other device** doesn't. A paper's reason and date and an attended mark's time are metadata: they never clash. The app never uploads the data or puts it in a link; it only goes into the file, share sheet or clipboard the person chooses (the file also carries a device name and a short random device id).
- **Buttons.** One **primary** per view (e.g. "Add 96 to My Papers"). **Secondary** for alternatives (Export, Share). **Text** buttons for tertiary actions (Clear all, Undo, Show all). Destructive actions are never primary-colored until the inline confirm step.
- **Follow toggle.** A labelled pill (28px tall, 44px on phones; `outline` border): a 14px ring mark + the label. Empty muted ring + "Add to My Papers" = not in My Papers; ink ring with an oxblood dot + "In My Papers" (`aria-pressed`, tooltip "In My Papers — remove") = in My Papers. Same mark as the map ring. In My Papers' own lists it reads "Remove".
- **Type pill and award mark** (#199). Every paper row (Matching papers, Recommended, Papers like theirs, Related papers, the My Papers itinerary) and paper details start with a **type pill**: a short label (config `typeStyles`: "Full" for Full/TVCG/CG&A, "Short", "Arts", else the type label), `meta` 0.72rem ink, 1px border and a 5px left cap in its `type-*` color, `rounded.full`, the full type ("TVCG Paper") in its tooltip and "Type:" for screen readers; it sits on the title's first line (inline, baseline-aligned) when the title wraps. Then the **award mark**: the group's icon alone (🏆 / 🏅 / 🎖️), the program's full award name in its tooltip and as its accessible name (`role="img"`, "Award: Honorable mention"); details show the icon with the full name ("🎖️ Mini-challenge 2: award for …").
- **Compact paper row** (#199): Recommended papers, Papers like theirs and Related papers share one row: pill · award · title (a `?paper=` link opening the details in place) · authors on one line (each a link to their profile, ellipsis) · "📍 room · day time · n% similar" · the row's own line ("✨ Like …") · its actions and **Details ▾**, which expands in place on `surface-sunken`: session · type, the full award, authors with affiliations, abstract, Conference page ↗ · links · "Open full details →".
- **Paper row.** Title (`title-paper`), authors (`body-sm`, muted, matched names highlighted on `surface-sunken`), type pill and award mark before the title, meta line (`meta`: type · session · 📍 **room** · day, time ET, e.g. "Tue Nov 10 10:00 ET"), follow toggle, "Conference page ↗" (muted `meta`, sans, smaller than the toggle) and the score ("54%", muted `meta`, tabular; "54% · abstract 2" with several My research abstracts) at the right end, after the title. Separated by hairlines. Clicking the title expands the row in place (abstract, affiliations, award, links: preprint, supplemental, conference page), US8.1. A separate details view with its own URL and related papers is Stage 2 (US8.2–8.3); on phones it becomes a sheet.
- **Map options.** "⚙ Options" in the nav bar (Explore only) opens a right-side drawer titled "Map options" with view settings only, in groups: Dimensionality reduction (UMAP / t-SNE / PCA), Animation, Appearance (theme; "Show “★ Your search” on the map", on by default, per device; hiding it only stops drawing it: paper-label emphasis and the aria-live line by the map still use where it lands; "Similarity colors", a select of the similarity schemes with a preview bar, per device, see Data Visualization → Color, with a query), Advanced (live projections, clusters and quality; the navio summary). Color by, Topic labels and Paper labels sit under the map itself; on phones Hide map and Select region share one row above it with the map's caption. Close ✕ / Done, Esc or a tap outside closes it; its open state is remembered per browser. Filters never live here.
- **Options → Animation** (#82). A group in the Options drawer, after Dimensionality reduction: switches _Animate the map_, _Align projections_, _Animate filter changes_, then segmented controls _Motion: All at once · By topic_ (only when the conference has topics) and _Speed: Slow · Normal · Fast_. While _Animate the map_ is off, the options that only shape motion are disabled (alignment still applies). Remembered per browser (`papersNavigator:animation`); only explicit choices are stored.
- **Add bar.** Above the list: "Matching papers n" (headline italic) + primary "Add N to My Papers", then the muted notes on their own line ("k already there", why bulk add is off). When all are in: disabled "✓ All n in My Papers". **It is the list's sticky header** (#142), on every layout: pinned under the nav while the list scrolls, on `background`, with a hairline under it only while stuck (the notes scroll away). Once the reader is past the list's top, a "↑ Top" text button appears at its right end (in reserved padding, so the bar never re-wraps); it and the title scroll back to the top of the list (not the page; instantly with reduced motion) and move focus to the list heading (`tabindex="-1"`). Phones: one ~44px line, "220 papers" + Add + ↑ Top. The page's `scroll-padding-top` is the nav plus the header's measured height, so rows scrolled into view (keyboard focus) are never hidden under it; on phones `scroll-padding-bottom` clears the tab bar.
- **Toast.** Bottom-center, inverted (ink background). Always carries Undo when it reports a change: "Added 96 · Undo". Lives 10 s; never stacks more than one.
- **Inline confirm.** Replaces the button in place: "Replace your 14 papers with these 2? [Replace] [Cancel]". No native `confirm()`.
- **Now card (phone).** `label-caps` kicker in primary ("NOW · UNTIL 09:30") + "3 of yours"; room in `room` type; session name muted; my talks with times (current talk's time in primary); conflict note at the bottom. 1.5px ink border.
- **Slot row (itinerary / Next).** Time (tabular, ink) · room (Newsreader) + session (muted) · count of my papers. Hairline separated.
- **Conflict note.** `primary-container` background: "⚠ Also now: America center · How can I do this myself? · 1 of yours". Shows its own time range when it differs.
- **Researchers index** (#78). `authors.html`: an underline search over names and institutions (accent-insensitive), a muted count line ("1,455 researchers in the program, most papers first"), then hairline rows _name (`title-paper`, links to the profile) · institutions (muted) · "3 papers" (`meta`)_, 100 at a time with "Show n more". On phones the institutions wrap under the name.
- **My Papers as the place to review** (Stage E). "All my papers" is your list; "Show" splits how you added papers ("★ Added by hand" always, then "★ Rated", "★ Added on Live", "✨ Recommended", "📱 Shared", "👤 From an author" when they have papers, then each rule). Above the list: the **facet strip** (the Explore widget, same look, counts and phone "Filter (n)" sheet) with **List** (In My Papers; Rated or attended, not in My Papers; 👎 Not for me — starts at, and Clear all returns to, In My Papers; remembered on this device), **Rating** (5★ … 1★, 👎 Not for me, Not rated), **Attended**, **Day**, **Type**, **Award**, **Topic**, **Session** (Reason stays in "Show"), then **Group by** None, Day, Reason, Topic, Rating, Attended, Type, Session, Award (each group a `<details open>` "LABEL (n)" in `label-caps`; days in order, ratings 5★ → Not rated, awards 🏆 → none, reasons your own → watch rules → "Not in My Papers", the rest by size with the empty group last). Your picks stay when the list changes (adding or removing a paper). A count line says "n in My Papers · +m not in My Papers". Rows are the compact paper row (pill, award, title, authors, "📍 room · day time", reason chips or *Not in My Papers* in italics, ★n / 👎 / "✓ Attended" markers, the note) with Add / In My Papers. Live's "Papers I rated" and "Papers I attended" stay complete there and link "Review all in My Papers →" (`my-papers.html#review=rating|attended`, which shows all three lists and groups, once). **Your data stays in this browser:** My Papers and Live show "**Saved only in this browser.** Your list, notes, ratings and attended papers aren't sent anywhere. Export JSON to keep a copy or move them to another device."; a dismissible "Back up your notes and ratings: Export JSON" above it after 10 new ratings, notes, 👎 or attended papers since the last export, or from the conference's last day (quiet for 24 h after an export or ✕; on iPhone Safari also "Safari may delete this site's data after 7 days without a visit: add it to your Home Screen or export."). If a save fails, every page shows a `primary-container` banner (`role="alert"`): "This browser isn't saving your changes … Export JSON now" (elsewhere "Open My Papers to export", landing on `#export` with the button outlined). The Live quick note says "Saved" for 2 s after it saves (screen readers hear it once per visit to the field). Live shows the same backup reminder, its Export JSON linking to My Papers (`#export`); dismissing it on either page quiets both. Collapsed review groups stay collapsed when the list redraws (per Group by), and Live's My Papers toggles update in place so focus stays. The site asks the browser to keep its data (`navigator.storage.persist()`) once you have some.
- **Live page** (#203, `live.html`, nav and tab bar after My Papers; phone first, one column, at most 720px wide). Top: a date-and-time field in the conference timezone; changing it sets the page's time by hand ("Set time: Wed Nov 11 10:40 · Back to now"), stored as an offset that keeps ticking and is forgotten on the next conference day. **Break view:** "Now · 10:00–11:30" (the running slot) and "Next · …" sections with one card per parallel session (`surface`, `outline` hairline, `rounded.md`, a hard 4px shadow at its lower right corner (`box-shadow: 4px 4px 0`, John) in the session's `type-*` color, echoing the official program's card accents, through config `sessionTypeColors`: an event by its session type, a paper session by its papers' most common program type. The stripe colors are the official program's hues muted to the type caps' lightness, OKLCH L ≈ 0.56–0.66 light, +0.10 dark, strong hues at 70% chroma; type pills keep their own three colors), ranked by how many of your papers each has: session name (`title-paper`), 📍 room · time, "**n** of yours" large on the right (muted when 0), a summary line ("7 papers · 7 Full · 🏆 1 · topic; topic"; topics joined with ";" because their labels contain commas), a "Papers" disclosure with compact rows (type pill, award, title opening the details, authors · topic, "In My Papers"; 10 then "Show all n") and a full-width "Going here". The first card is "RECOMMENDED" (`primary` label-caps) when it has any of yours. Sessions without papers (plenaries, panels, tutorials, meetups; `sessions.json` from the VIS sessions page) are in the program too: a card with name, 📍 room · its own time, the type as the summary ("Plenary", "VIS Panels"), "Details on ieeevis.org ↗" and Going here, but no "of yours" or Papers. One that overlaps paper sessions joins their slots without stretching them (an all-day exhibition stays a card in each slot); one with nothing else on is its own slot ("Now · 17:00–18:30 · 1 session": Awards). In a slot, a plenary comes first, then paper sessions, then other events, each by start and room (after the ones with most of yours). Checked in to one, the session view says "Plenary · no papers to rate here." with the link, then a "Quick note…" field (the talks' quick note) for a note on the session itself, kept with the paper notes under `session:<sessionId>` (so Export carries it); its card shows the note ("📝 …", `body-sm`). **Session notes** (after Papers I attended): every session you noted, by time, with its name (`title-paper`), type · 📍 room · day time and its note to edit (the same quick note), so a note stays reachable after its slot; a note whose session left the program is kept, under its id. Empty: "Notes you take in plenaries, panels and meetups (check in with Going here) show up here." "Later today" lists the day's remaining slots ("13:00 · 5 sessions · 2 of yours"; a tap moves the time there); after the last slot, "No more sessions today" (during the last slot, "Nothing after this today") and the next day's first slot. **Session view** (after Going here): name, 📍 room · time, "Leave session"; a **"Soon"** button (#208; dark pill, `primary` count badge of talks worth moving for in other rooms; fixed above the tab bar on phones, top-right of the session on desktop) opening **"Worth moving for"** over the view (phones: a bottom sheet, at most 60% tall, over a light dim; desktop: a 320px popover; ✕, Esc and the dim close it, focus returns to the button): the next two talks of each room (plus one that started under 2 minutes ago) that are in My Papers ("★ My Papers", "👥 person", "🏫 institution", "🔍 topic") or awarded ("🏆 Best", "🏅 Honorable mention", "🎖️ Award"), My Papers first, then awards, then time; each "in 8 min · 10:48 · 📍 Room", pill, award, title (2 lines), reason chips and "Go there →" (or "this room"); then "On now": a line per other room with its talk and chips, opening to its talks and "Go there →". It updates in place as the clock ticks; then the talks in order, the one on now marked with a 3px `primary` left rule and "NOW", each with 1–5 stars (44px buttons, "Rate n of 5") or **👎 Not for me** (a 44px round toggle; one or the other; #208), **✓ Attended** (#208), "Add to My Papers" when it isn't there (reason "★ Added on Live") a one-line quick note (the paper's "📝 My note") and "Details ▾": the same in-place panel as Recommended (session · type, award, authors with affiliations, abstract, links, "Open full details →" to the details panel), collapsed by default so the list stays short. A clock tick only moves the NOW mark, so typing is never interrupted. **Papers I attended** (#208): by day and time, with ★n, 👎 or "Rate it?" and the note, and nothing else (no My Papers toggle: John, short like Papers I rated); marked automatically for the checked-in session's talks you were there for 5+ minutes (real clock only), or by hand ("✓ Attended", "I was there" in details; an untick is remembered). Nothing adds a paper to My Papers by itself: rating, 👎, notes and attending don't; "Add to My Papers" does (John). **Papers I rated:** best first, then a "👎 Not for me" section, "★★★★☆" (heard as "Rated 4 of 5"), pill, award, title, 📝 note, and nothing else (no My Papers toggle, Post or Discussion: John, to keep it short); filters Day and "4★ and up". **Post on Bluesky** (Stage C): talks have "Post", which opens a panel under the row: an editable draft `"<title>" by <authors> ★★★★ <note>`, then the link and `#ieeevis` (empty parts left out), with a live "n / 300" grapheme count (`primary` and bold when over); when the draft is over, the authors shorten first (your picked @handles, then the first other author, then "et al."), then the title ("…"); the note and the link are never cut, and it follows your rating and note until you type in it; then it's yours, with "Reset draft" and a note when a later change (a tag, the link) can't reach it. The draft box grows to show it all. An open panel survives the list redrawing. Link: "Conference page" (default) or "This tool" (remembered). Each author has "Find on Bluesky": Bluesky's public search for that name (sent only on tap) lists up to 5 accounts with what tells them apart: a 32px round avatar, name, @handle, the bio (2 lines), "1,200 followers · 45 posts · since May 2023", "✓ Matches the paper: <affiliation>" (`primary`) when the bio names a distinctive word of the author's affiliation in the paper (a hint, never a pick), and "View on Bluesky ↗" to check the profile; then "None of these"; a picked handle shows as "@handle ✕", is remembered by name on this device, and is never picked automatically ("No accounts found", "Bluesky search needs a connection"). "Take photo" and "Choose photos" (shown only where the device can share photos) add photos for "Share…" (the phone's share menu); "Copy text & open Bluesky" opens Bluesky's compose page with the draft, in the tap itself (no popup blocking), and copies it. All its buttons are at least 44px tall. Nothing is posted from the site. "💬 Discussion" links the @papers.ieeevis.org post about a paper (matched by the paper id in its link, else its quoted title), on the Live page only; its feed is read once per visit, after the page shows. Paper details on every page show the same stars ("Your rating", label-caps, before 📝 My note), and rated papers get "★4" after their title in Explore, My Papers and researcher profiles (Stage B). Ratings go in Export / Import JSON (`ratings`, `{paperId: 1..5}`; merged on import, a rating already on the device wins; never in a share link). Ratings, the check-in and the set time stay on this device only (`papersNavigator:<id>:ratings`, `:liveCheckIn`, `:liveClock`), never in a URL.
- **Researcher profile** (#78). `authors.html?name=<name>`: "← All researchers", the name (`display`), affiliations as listed (with counts when more than one; when they differ beyond case, accents and punctuation, the muted note "Listed with 2 affiliations: this may be more than one person with the same name"), then the actions **Watch** (secondary; "Watching" when the author rule exists) and the primary "Add N to My Papers" ("✓ All n in My Papers" when all are in; reason "👤 _Name_"). Sections: _When they present_ ("3 papers · Tue 2 talks · Thu 1 poster", then "NEXT Tue Nov 10 10:00 ET · 📍 Room · _title_", or NOW while one is on), _Topics and keywords_ (inferred topics and keywords as chips with counts), _Co-authors_ (links to their profiles, shared-paper counts), _Papers_ (paper rows with the follow toggle; the title opens the details, "Conference page ↗" opens the conference site). A paper that overlaps something in My Papers (other session) gets a conflict note in its row: "⚠ Same time as “_title_” in My Papers". An unknown name says so and links to the index.
- **Topic and keyword links** (#154). On a researcher profile each inferred-topic and keyword chip (with its count) is a link, and paper details show an "Inferred topic" chip and "Keywords" chips (muted meta labels) under the session line. Each opens Explore filtered by that one topic or keyword (`#q=&type=&topic=…` / `kw=…`): no search, since the default query's relevance cut would hide most of its papers (a followed link with an empty `q` also pauses My research, with the usual "My research paused · Resume" toast; a reload or Back doesn't), and all types, so a workshop's or poster's topic isn't hidden by the Main tracks default. Details show the first 10 keywords, then "Show all n" (focus moves to the first new chip). Chips are outline pills, no underline, a sunken background on hover, 44px tall on touch; their label reads "Keyword “Color” (3 of theirs): show its papers on Explore".
- **Inferred topics** (#156). The map's topic clusters are called "Inferred topics" wherever they're named in full (researcher profiles, paper details), with the tooltip "Inferred from the abstracts: a cluster of papers on the map, labelled automatically, not assigned by the conference". Not "areas": IEEE VIS has its own six areas, which these are not. Explore's facet, Color by and legend keep the short "Topic".
- **Papers like theirs** (#150). Last on a researcher profile, under their papers: the 5 papers in the program most similar to theirs ("Show more (5)"), their own left out. Score = max cosine similarity to any of their papers (max, not mean, as in Recommended papers: people work on several topics). Rows exactly like Recommended papers (title opens the details, room · time · "n% similar", "✨ Like <their paper>"), with the Add to My Papers / In My Papers toggle instead of Add + Dismiss. Past papers stay (the page also serves people browsing the program). The embeddings load after first paint ("Finding papers like theirs…"; offline before they were saved: the same unavailable note with Try again).
- **About page** (#88). `about.html`: the project, the privacy policy and a tutorial by task (Explore, My Papers, Researchers), with an "On this page" contents list of anchors; running text at 70ch, headings in Newsreader. Conference facts (name, dates, program website) come from the config. Its privacy claims must match the code: the localStorage list is `STORAGE_ITEMS` in `src/lib/about.js`, and a test fails when the app writes a key it doesn't list. The footer links to it as "About & privacy".
- **Footer** (#189). On every page, under a hairline (`outline`), in muted `meta`: line 1 credits "Made with ❤️ by John Alexis Guerra Gómez, 2026 · MIT License · Source code · About & privacy"; line 2 "Questions, suggestions, comments? Reach out on" + johnguerra.bsky.social · @jguerra@vis.social · dutoguerra (LinkedIn) · @duto_guerra · @guerravis (en español), the accounts and handles of John's CHI 2026 navigator. Each link is an inline 14px filled monochrome mark (the platform name is read to screen readers only) (`currentColor`, `aria-hidden`, Bootstrap Icons paths) + visible text; links are muted and turn ink on hover. Built by `src/lib/footer.js` into the config's `footer`; it must stay request-free (no icon fonts, remote images or scripts; external links `target="_blank" rel="noopener"` with nothing in the URL), which `test/footer.test.js` checks. Wraps on phones (links never split from their mark) and sits above the tab bar via body's bottom padding. The ❤️ is John's sign-off, the one emoji outside the marker set.
- **Empty states** say what to do next, in one sentence and one action: "Nothing of yours right now. Next: 10:00, Essex north."

## Do's and Don'ts

**Do**

- Use tokens via CSS custom properties; add a token here before using a new value.
- Put the count on every bulk button and make it equal what's listed.
- Show every active constraint on screen; make each removable.
- Give every list-changing action an Undo.
- Use serif for reading, sans for operating.
- Keep the map's color for similarity (or one chosen category), and the ring for My Papers.

**Don't**

- Don't use default browser controls unstyled (selects, checkboxes, range inputs, `details` triangles). Style them to these tokens or use our widgets.
- Don't use gradients (except the legend ramp), glassmorphism, drop shadows on in-page elements, or colored left-border cards.
- Don't use the accent for decoration or headings.
- Don't put nested scroll boxes inside rows.
- Don't use Inter, Roboto or Arial.
- Don't hide filters behind a drawer with no on-page trace.
- Don't use `alert`/`confirm`/`prompt`.

## Vocabulary

UI copy uses these terms and only these (PRD §4). Sentence case everywhere.

| Say                           | Meaning                                                                                            | Never say                                                  |
| ----------------------------- | -------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| **Program**                   | everything presented at the conference                                                             | data, items                                                |
| **Matching papers**           | what's listed now after search, relevance, facets, map region                                      | selected papers, selection, results in score range         |
| **My Papers**                 | the papers you keep                                                                                | followed, favorites, my selection                          |
| **Add to My Papers / Remove** | one-paper actions                                                                                  | follow / unfollow, star                                    |
| **Watch**                     | a standing rule (person, institution, research topic) whose papers are always in My Papers         | subscribe, follow author                                   |
| **Researcher**                | anyone listed as an author in the program; their page is a profile ("Researchers" in the nav)      | people, speaker, user                                      |
| **Research topic**            | a search watched as a rule at Strong or Good ("🔍 LLM agents"); kept in sync after program updates | saved search, alert, topic (that word is for map clusters) |
| **My research**               | ranking the program against your own pasted abstracts (US11.4); chip "My research (2 abstracts)"   | my profile, recommendations, upload                        |
| **Topic**                     | a cluster of similar papers on the map (US2.3), with its label; "Inferred topic(s)" in full (#156) | research topic, category                                   |
| **Reason**                    | why a paper is in My Papers ("🏫 Northeastern University")                                         | tag, source                                                |
| **Itinerary**                 | My Papers by day, slot, room                                                                       | schedule preview, where to go                              |
| **Now / Next**                | what's on for you at the current conference time                                                   | live                                                       |
| **My note / Note**            | your private note on a paper (#152): "📝 My note" in its details, "📝 Note" on rows           | comment, annotation, bookmark                              |
| **Strong / Good / Loose / All** | relevance levels of a search (a research topic is watched at Strong, Good or Loose; key `weak`), labelled "Match to your search:" / "Match to your research:"; how closely a paper matches by meaning, never its quality | score range, threshold, relevance (as a visible label), quality, Weak |

Counts use the noun correctly ("1 paper", "2 papers"). Times: `08:24`, days: `Thu Nov 12`, always with "ET" (from config) in headers. The zone is written "ET", never "EST"/"EDT": `conferenceZone()` / `formatWhen()` in `src/lib/time.js` ("Tue Nov 10 10:00 ET"): the config's `timezoneLabel` if set, else the zone's generic code ("ET"), else its short abbreviation ("GMT+1", never "Germany Time").

## Interaction & State

- **Two things stay visibly separate:** _matching papers_ (temporary, what you see) and _My Papers_ (persistent, what you keep). Every control acts on exactly one of them, and its label says which.
- **Three ways into My Papers:** the follow toggle on one paper; **Watch** on a person/institution, or "🔍 Watch topic" on a search (a rule, kept in sync after re-scrapes); **Add N** for exactly the listed papers. No bulk remove on Explore.
- **Research topics** (#24): "🔍 Watch topic" sits beside "My research" (a secondary button; its title says "Watch this search as a research topic") and opens an inline preview (no dialog): Strong / Good with the count in the whole program (all types, not just the matching papers), how many would join My Papers, and the papers just in and just out. The rule keeps the score cut of the chosen level at save time, plus its matches, so My Papers shows them without the language model; pages re-evaluate them in the background after first paint (skipped with Save-Data, then a quiet note says matches are pending). The Watching section shows each rule's count and where its papers fall (papers per day, busiest session).
- **My research** (#27): a secondary "My research" button beside the search opens an inline panel: a textarea for one or more abstracts (blank line between them, up to 10), the note "Stays on this device", Rank the program / Delete from this device / Cancel. Ranking replaces the search (one ranking at a time; typing a search leaves it) and drives the same list, map colors and Strong / Good / Loose / All; its chip is "My research (n abstracts) · Good matches ✕". A paper's score is its closest abstract (max, not an average: abstracts are usually distinct projects), shown as "· abstract 2" in the row. Long abstracts are embedded in chunks of whole sentences (≤ 120 words, inside the model's 256-token window) and mean-pooled, never truncated. Abstracts score higher and more variably than short queries, so their cuts come from the score distribution: Good = mean + 2 sd, Strong = mean + 2.5 sd, Loose = mean + 1 sd (search keeps 0.30 for Good and 0.20 for Loose). "🔍 Watch topic" asks for a short name ("My research"), which is the 🔍 reason; the abstracts are stored on the rule in this browser, re-evaluated like any research topic (only when the program or the rule changes; abstract vectors are cached), and **left out of share links** (private, too long, and a name alone can't be re-evaluated). Export carries them, with the note "Includes the abstracts of your research topics" beside the button. "Delete from this device" with saved research topics asks inline: delete the abstracts only (the topics keep their copy) or also stop watching them; the toast has Undo. The abstracts live in localStorage per conference and never go in a URL.
- **Recommended papers** (#26, US11.3): a My Papers section ranking papers not in My Papers by their highest similarity to any paper in it (max, not mean: a list mixes interests and the mean favors generic papers between them). Each row says why ("✨ Like _title_", opening that paper's details) and offers "Add to My Papers" (reason "✨ Like _title_") and "Dismiss" (Undo toast; kept on this device, not in exports or share links). Top 10, then "Show more". Computed after first paint from the precomputed embeddings, never the language model.
- **Paper notes** (#152): "📝 My note" in the paper details (every page that has them, before the abstract): a labelled textarea (`surface`, muted outline, `rounded.sm`, `body-sm`; 16px on phones so iOS doesn't zoom) with the muted `meta` line "Saved as you type, only on this device." and the text button "Delete note" (Undo toast "Note deleted"). No Save button: it autosaves 0.5 s after typing stops, on blur, when the panel closes and when the page is hidden (reload, tab close, app switch); an emptied note is no note. Screen readers hear the first save and failures, not every pause. The panel is never rebuilt while you type (related papers fill in place), and only opening a paper moves focus to Close ✕. Typing is capped at 10,000 characters; imported and merged notes are never truncated. A note works on any paper and never adds it to My Papers. Rows of papers with a note show "📝 Note" first in their meta line (Explore, researcher profiles, the itinerary); My Papers' list shows the note itself under the meta line (`body-sm`, line breaks kept, clamped to 3 lines until More), and its search matches note text. Notes live in localStorage per conference (`papersNavigator:<id>:notes`) and in the Export file (`notes: {paperId: text}`; the note beside Export says "Includes your notes"); Import always merges them, even on Replace: a paper with a different note on each side keeps both (yours first) unless one contains the other. **Never** in a URL, share link or request.
- **Researchers** (#78): only this conference's program (no external data; works offline after one visit, the page is precached). Identity is the normalized name, the same key author Watch rules match on (compatibility-normalized, case- and accent-insensitive, whitespace collapsed), so a profile groups exactly what its Watch keeps: homonyms merge and their affiliations show it; the most common spelling is the name shown. Every author name (paper rows, paper details, the Watching list) links to `authors.html?name=…`; on the Researchers page those links open in place and each profile is a history entry (Back/Forward), while paper details keep their `?paper=` panel. Times and days use the conference timezone.
- **Composition is a visible chain:** query → relevance → facets → map region → list. The list header count equals the list. Adding an author or institution facet while a query is active switches relevance to _All_ (decided in issue #1), and says so in the toast.
- **Feedback within 100 ms** for every click (state change in place); toasts for anything that changed My Papers.
- **Undo over confirm** (principle 5). Removal of one paper: toast with Undo. Remove a rule: inline choice "Remove rule only / Remove rule and its 12 papers". Replace (share link, import): inline confirm showing what will be lost, plus a one-level backup. **Clear My Papers** (#164; a text button, hidden while the list is empty): inline confirm "Remove all 12 papers from My Papers? Your notes stay. [Clear] [Cancel]"; with watches it offers the choice "[Clear papers only] [Clear papers and stop 2 watches] [Cancel]". The count is the papers still in the program and follows the list while the question is open (if the list empties, it closes). The group is named by the question (`aria-labelledby`) and described by what stays; focus starts on Cancel and Escape cancels. "Papers only" removes every paper like Remove does (papers a watch brings in become exceptions, so the watches keep adding only papers the program gains later); the other choice also stops the watches. Notes are never touched. The toast ("Removed 12 papers from My Papers · Undo", Undo focused, focus back on the button after Undo) restores each entry where it was (papers added meanwhile stay), and like Replace the cleared list goes to the one-level backup with the exceptions and watches it changed, so "Restore previous list" brings it all back once the toast is gone (`src/components/clearMyPapers.js`, `createMyPapers().clear` in `src/lib/rules.js`). Watching a person, institution or topic again drops the exceptions for the papers it matches.
- **Hover is never required.** Anything shown on hover is also reachable by tap/focus.
- **URL reflects shareable state** (query, facets, open paper) so a view can be linked. Explore's view (#92) lives in the URL **fragment**, which never reaches the server's logs or other sites through Referer: `#q=…&level=…&type=…&author=…&inst=…&kw=…&session=…&topic=…&color=…&proj=…&labels=0&map=0&region=x0,x1,y0,y1`. A facet repeats its key per value (names contain commas); defaults are left out, so a fresh visit has a bare URL. Because the default view has a search and Main tracks, a cleared search is `q=` and all types is `type=`. `level` is written only with a search; `region` only with its projection (data units, 3 decimals), and only in the default projection or an aligned one (Align projections, the default), so it means the same on any device. It is written with replaceState as the view changes (no history entry per keystroke) and read once at load. Back/Forward belong to paper details (`?paper=`, a public id, so a query param); after one, the page writes its view back onto that entry. A link that differs only in its fragment, pasted into the address bar, reloads the page from that link if the fragment has one of the page's own keys (an in-page anchor such as `#privacy` doesn't). A link is attacker-controllable: at load the fragment keeps only the page's keys and the share keys (`follow`, `watch`), and one over 4 KB is dropped. Writes stay under 4 KB too: the region goes first, then facet values (with a console warning). Paper title links (`?paper=`) never carry the fragment, so copying one doesn't share your search and filters. The map region stays across redraws (filters, Color by, theme) until it's cleared or the projection changes. The Researchers search is `authors.html#q=…`. **Never in a URL:** "My research" abstracts (a link with a search pauses My research on that device, which keeps its abstracts; a toast "My research paused · Resume" brings it back), Appearance and other per-device settings, the Options drawer's open state, live projections and clusters (computed in this browser). A bare Explore URL (e.g. the nav link) starts fresh: the URL is the only place this state is kept. The `#follow=…&watch=…` share link (My Papers) uses the same fragment, and handling it removes only its own keys.
- **Loading:** map and list render from static data first (the model downloads after them); search shows its loading line; the model's arrival only re-ranks the list.
- **Motion:** 120–200 ms ease-out for popovers, sheets and toasts; no decorative animation; respect `prefers-reduced-motion`. The one longer motion is the **map animation** (#82), which carries meaning (where papers and topics go): see _Map animation_ under Data Visualization.

## Data Visualization

The map is the overview (principle 3). Rules:

- **Position** = the 2D projection (UMAP default; t-SNE/PCA in advanced settings). No axes, no grid; a one-line caption explains it ("Similar papers sit close together").
- **Color, with a query:** similarity on a continuous color scheme chosen in Map options → Appearance → "Similarity colors" (#166), remembered per device (`papersNavigator:similarityScheme`). **Default: Vega's `brownbluegreen`**, the full diverging scheme John's CHI 2026 navigator used (its notebook colored the score with the first option of an unset select, `brownbluegreen`). The choices are every continuous Vega scheme (https://vega.github.io/vega/docs/schemes/), grouped as there: sequential single-hue, sequential multi-hue, diverging, cyclical (categorical schemes are left out: similarity is a number); plus **oxblood**, our own ramp below. The map passes the name to Vega-Lite's `scale.scheme`. **Fixed domain (#184): 0 → 60% similarity, clamped**, for every search, filter, relevance level and My research, so a color always means the same %: scores of 60% and above get the strongest color, below 0 the weakest (My research scores run higher, so more of its dots sit at the strong end, as intended). Its midpoint, 30%, is the search's Good cut, so a diverging scheme splits at Good (light middle = Good; one arm below it, the other above). It replaced #166's live domain (level cut → best match on the map), which repainted every dot when the level or the filters changed. Size follows the same domain, and the tapered legend reads the map's own scales, so they always match. Categorical Color by is unaffected. **Contrast trade-off, accepted at John's request:** a diverging scheme's middle is near white, so mid-similarity papers nearly vanish on the light page (`brownbluegreen` #eef1ea is 1.09:1 on `background`; 7 of its 11 stops are under 3:1 in light mode; in dark mode its two darkest ends are 2.1:1 and 2.0:1 on `dark-background`; `purpleorange`: 6 of 11 under 3:1 in light, 3 in dark). Sequential schemes whose strong end is light invert the salience on the light page: `viridis`' best match `#fde725` is 1.2:1 on `background`, so the strongest matches are the faintest dots (offered anyway; John's call). Vega schemes have no dark-mode variant. The legend and the per-paper score text carry the order where color fails; readers who need contrast pick **oxblood**. **Oxblood** (`viz-similarity-1 → 3`, light → dark; in dark mode dim → bright) is the legible choice: one hue (CIELAB h ≈ 33°), lightness alone carries the order, in even steps (light 59 → 43 → 26 L\*, dark 43 → 60 → 77; Vega's sRGB blend between stops keeps steps within 3.1–3.5 L\* per tenth); its faintest stop keeps 3:1 contrast with the page background in both themes (#130); on the legend's `surface` in dark mode it is 2.85:1. (Measured for #166: the most faithful *legible* cut of `brownbluegreen` would be its teal arm only, light t = 0.825 → 1, `#409c93` → `#16766e` → `#025147`, faintest 3.13:1; dark `#187a72` → `#4da79e` → `#8ed1c7`, 3.52:1; John preferred the full scheme.) Papers below the current relevance level are `viz-dim`. Without a query and without color-by: `viz-neutral`.
- **Size** echoes similarity (point area 12–240 px², radius ~2–9px, widened at John's request so the strongest matches stand out) when color is similarity too, over the same fixed domain as the color ramp (#130, #184): the smallest dot at 0%, the largest at 60% and above, clamped; papers below the relevance level (`viz-dim`) are context and get the smallest dot; never encode a second variable with size (so the current "Size by" option goes away).
- **Relevance levels** (Strong / Good / Loose / All; key `weak` for Loose) are cut points on the similarity score (search, fixed so a level means the same % in every search (#186): Strong 0.45, Good 0.30, Loose 0.20, loosely related papers that Good leaves out; when fewer than 5 papers reach 0.30, Good falls back to the 10th best score and Loose to ⅔ of it, while Strong stays 0.45); how they're derived from the score distribution is left to the relevance-control issue. The ramp's midpoint is the Good cut (30%, #184).
- **"Color by" a category** (type, room, session, topic) is optional and replaces similarity. The **ten** largest categories of the whole program get `viz-cat-1..10` in that fixed order, everything else is `viz-cat-other` ("Other"). Color follows the category, never its rank: a filter must not repaint survivors. **Legend highlight** (secondary encoding): pointing at a legend entry keeps only that category's papers in color (the rest `viz-dim`, like a brush) and leaving it restores them; a click pins the highlight, clicking it again clears it (another entry's click moves it); entries show a pointer cursor. While a category is picked, the other legend entries fade (symbols to 35% of their opacity, labels to 60% so they stay readable), paper labels show only on that category's papers, and Esc drops the pick (when no paper is pinned; a pinned paper goes first). Legend pointing and clicks stay in the legend: they never clear a selected map region, pin or unpin a paper, or show a paper's tooltip underneath. On phones (the map takes no touches) a tap on an entry toggles its highlight. On maps under 500px wide the legend's labels are cut at 90px (an ellipsis), so its up to 11 entries cover less of the map. **Trade-off, accepted at John's request (#200):** a scatterplot puts every hue next to every other, and only the first three stay apart for color-blind readers on all pairs. Ten can't: the dataviz validator's all-pairs check fails (light: brown `viz-cat-10` vs green `viz-cat-6` ΔE 1.6 deutan; red vs orange ΔE 7.1 even for normal vision, floor 15; dark similar). The ten pass on adjacent pairs, the legend's order (light: worst CVD ΔE 9.1, normal 19.6; dark: 8.4 / 19.3, all ≥ 3:1 contrast), so the legend reads cleanly and its highlight is how a reader finds one category exactly. Slots 4–8 are the dataviz reference palette's (yellow, magenta, green, violet, red); 9 cyan and 10 brown were added and validated in that order (cyan between red and brown keeps that pair apart). Light yellow, magenta, aqua and cyan sit under 3:1 on the paper (relief: the legend and its highlight).
- **Reliability** (#84, Advanced): once the Advanced panel has measured the projection on the map, "Color by: Reliability" shows each paper's local quality score (trustworthiness by default; continuity, steadiness or cohesiveness selectable; k from the quality table) on the indigo **reliability ramp** `viz-reliability-1 → 3`. Unlike similarity, the ramp **darkens toward the least reliable papers** (in dark mode: brightens), because those are what the reader should notice; its hue keeps it apart from similarity and from `viz-dim`. Domain: the projection's 5th percentile to its maximum (lower values clamp). Legend title names the metric and k ("Reliability (trustworthiness, k=10)"); the tooltip adds "Reliability 0.83".
- **Distortion overlay** (#84, Options → Advanced toggle): behind the points, a light grid of `viz-reliability-3` whose opacity (0–0.35) grows where the Gaussian-kernel average of nearby papers' scores (8px cells, 20px bandwidth) falls below the projection's lower quartile, strongest at its 5th percentile; blank elsewhere and far from any paper. It never takes pointer events, never moves the scales, and adds a "▪ Shaded: least reliable areas" key next to "◯ In My Papers". Both appear only once computed for the current projection (precomputed or live) and follow k and the metric.
- Palettes validated with the dataviz validator: reliability ramp single hue and monotone; its light end `viz-reliability-1` is 2.0:1 on `background`, and in dark mode its dim end `dark-viz-reliability-1` is 2.2:1 on `dark-background` (lightest marks need the legend and tooltip, not contrast alone).
- **Topic labels** (clusters, US2.3): Newsreader (`font-serif`) medium, 15px (13px on maps under 500px wide), ink (`on-surface`) on a 4px halo of `background`, at each topic's center, on by default ("Topic labels" toggle). Topic names are keyword lists, so they break after each ", " and then wrap at about 18 characters, centered, line height 1.1 ("Topological," / "dimensionality" / "reduction"). A label near the map's edge shifts inward (only as far as needed) so its whole wrapped box stays 4px inside the plot (#125). A label whose wrapped box would overlap a larger topic's is left out. They add no hue; "Color by: Topic" follows the 10 + Other rule.
- **Paper labels** (#99): each paper's 1–2 word `shortLabel` ("MAPLE", "Tactile LLM"), regular 10px `font-sans` in `on-surface-muted` on a 3px `background` halo with round joins. That makes them a clearly quieter tier than the serif topic labels, with no hue. [smart-labels](https://github.com/john-guerra/smart-labels) draws them in an SVG laid over the map that never takes the pointer, so the brush, clicks, tooltip and neighbours work as before. smart-labels' own hover label is off because the tooltip already starts with "Label". **Which:** only papers drawn in color (inside the region selection, at or above the relevance level, and the pinned paper with its neighbours while one is pinned). Among them, a paper gets a label when its Voronoi cell (built from the papers in color plus the map's corners) has more than 1200 px² of room. The label sits toward the cell's center, at most 30px from the point. **Leader lines:** when a label sits 10px or more from its point, a 0.75px `on-surface-muted` line at 70% opacity joins them (smart-labels' anchor line) and stops 3px short of the dot. The lines pass under the topic labels, the query marker and the legend. **Priority:** the pinned paper always gets its label, moved above, below or beside its point (with a leader line) if its spot is taken. Next come the query marker's nearest paper and the top 8 Strong matches (shown whenever they fit), then the rest ordered by room. There is no cap: every paper with room gets its label, so zooming in (more room) shows more. A label is left out if it would overlap a topic label (its wrapped box), the query marker or its label, the legend, a pinned paper's neighbour percentages or another paper label, or would leave the map. **When:** labels hide during map animations and redraw from scratch (debounced 120 ms) when the motion settles, or when the brush, relevance level, pin or query changes. Filters, projections, size and theme redraw the map and its labels. The "Paper labels" toggle sits under the map, next to Topic labels, and is remembered per device (not in the URL). **It is on by default except on phones** (< 640px), where even a sprinkle crowds the small map.
- **In My Papers** = a 1.5px `viz-followed-ring` ring around the point, always on, independent of color-by. Same meaning as the follow toggle.
- **Brush / map region:** points outside are `viz-dim`; the region becomes a chip ("Map region ✕"). It survives filter, search, color and theme changes; switching projections clears it (its coordinates mean nothing in another projection).
- **Map zoom and pan** (spec `docs/superpowers/specs/2026-12-03-map-zoom-design.md`): a plain drag pans the Explore map (cursor grab/grabbing); ⌘/Ctrl + wheel or a trackpad pinch zooms around the pointer, two fingers pinch and pan on touch, double-click zooms in ×2; a plain wheel and a one-finger swipe always scroll the page. 1× (the whole map) to 20×, panning kept inside the map. Region selection is a mode at every width: **Select region** (or Shift + drag) draws the brush, Escape or one selection ends it, the brush stays on the same papers while zooming, and a click on empty map space clears it. Above the map, beside Select region: **+** / **−** / **Reset zoom** (`btn-secondary`; accessible names "Zoom in on the map", "Zoom out on the map", "Reset map zoom"; Reset disabled at 1×) and a muted `meta` hint "Drag to move · ⌘ + scroll or pinch to zoom" (Ctrl off macOS; phones "Pinch with two fingers to zoom"). A plain scroll over the map shows "Use ⌘ + scroll to zoom the map" centred on it for 1.5 s (at most every 10 s; phones "Use two fingers to zoom the map", once per visit, after a one-finger swipe that starts on the map): `surface` at 92%, `label-md`, never takes the pointer, hidden from screen readers. **Overview:** a canvas under the map's lower-right corner, never over the map (160 px wide on desktop, 100 px on phones, the map's aspect ratio; `outline` hairline, `rounded.sm`): every paper as a 2 px `viz-dim` dot, the papers in color in their hue, the view as a 1.5 px `primary` rectangle with the rest shaded by the background at 40%; at 1× at 50% opacity. Clicking it centres the view there, dragging the rectangle pans; a reactive widget (`.value` = the window). `role="img"`, labelled "Overview: Zoomed in 4×, showing the upper left of the map". **Labels while zooming:** topic labels move with the map and are re-culled for the window (those whose centre is in view, no overlaps) at most every 150 ms and when the gesture ends; paper labels move with their points every frame and are re-placed at the same pace, so zooming in shows more of both. A new projection starts at 1×; search, filters and Color by keep the same area in view. **Keyboard:** the map takes focus (`tabindex=0`, the blue focus ring; `role="application"`, `aria-roledescription="map"`; its drawing stays `aria-hidden`, #134). Reached with Tab, arrow keys move it by a fifth of the view (a key that moves nothing, e.g. an arrow at 1×, and any key after focusing it with a click, is left to the page, so arrows still scroll), **+**/**=** and **−** zoom ×2, **0** shows the whole map (⌘/Ctrl combinations stay the browser's). Its accessible name says what it shows and which keys work ("Map of papers. Zoomed in 4×, showing the upper left of the map. Arrow keys move it, + and − zoom, 0 shows the whole map."), kept current as it zooms. A drag never selects text on the map.
- **Map animation** (#82, object constancy): switching projections moves each paper from where it was to where it goes, cubic ease-in-out, the scale domain easing with it so the frame never jumps. Projections are first **aligned** (orthogonal Procrustes: rotation or reflection, uniform scale, translation) to the default projection, so the motion shows real differences, not an arbitrary spin; every projection aligns to the same reference so switching back and forth is stable. _By topic_ (default) stages the motion one topic at a time, largest first and unclustered papers last, each stage one Speed step long (Slow 1200 · Normal 700 · Fast 400 ms) with overlap, at most 3 steps in total; topic labels fade out at the start and back in at their new centers as each topic lands. Filter changes animate in one step: leaving papers fade out where they were, entering ones fade in at their positions. Off by default under `prefers-reduced-motion` (the user can turn it on); a redraw mid-motion continues from where the points are.
- **Hover** a point: tooltip with title, type, room, day/time. **Click**: open that paper's details (desktop: scroll to/expand it in the list; phone: details sheet). No hidden "clicked point" mode.
- **Nearest neighbours** (#102): hovering near a point (the tooltip's 24 px radius) previews its k true neighbours (cosine in the embedding, among the papers on the map; k = 10 or 15 in Options → Advanced, "Nearest neighbours on hover", both remembered per device): 1px ink lines from the paper to each neighbour, the paper in a 2.5px ink ring, each neighbour labelled with its similarity ("72%", muted on a background halo), every other point `viz-dim`. A neighbour whose rank by map distance is beyond max(3k, 10% of the papers on the map) is a **missing neighbour** (far on the map; the cut scales with filters, and the strict "within the k nearest" would dash most lines): its line is dashed (4/3), so the distinction never rests on color; a paper among the k nearest on the map that is not a true neighbour is a **false neighbour**: dotted muted ring. No new hue: ink and muted ink only. **Click or tap** pins it and scrolls the list to that same paper (the nearest point is the one source for both); a card lists the neighbours with similarity and map-distance rank ("66% similar · map #43 (far)") and "7 of 10 close on the map (within its 30 nearest)", each title opening the details. **Desktop (sticky map, ≥ 1024px):** the card floats over the map's bottom-right corner (#114) and stays compact: `surface`, `var(--elevation-1)`, `rounded.md`, 280px wide. A one-line header "10 neighbours of ‘…’" with a ▾/▸ collapse toggle (`aria-expanded`) and ✕, then the top 5 as one-line 40px rows (44px on touch): the title clamped with an ellipsis (the one place a paper title is truncated: its full text is in the `title` tooltip on hover/focus and in the details it opens) and the similarity ("72%", "61% far") on the same line; the summary line moves to the header's tooltip. About 280px tall. "Show all k" ("Show fewer" back; it holds while the same paper stays pinned) lists them all, the card capped at 60% of the map's height with the list scrolling inside it. On maps under 600px tall it starts collapsed (header only) until the reader opens it; their choice then holds across pins. It covers and takes the pointer only in its own box. **Stacked layouts:** the full list sits under the map's controls. Hidden in print, with the tab bar and ⚙ Options. **Esc** closes the topmost layer only: paper details, then the Options drawer, then the pin; the card's ✕ or a click on empty map space also unpins. The pin survives redraws (filters, search, projections) while the paper is on the map, and is not in the URL (a passing look; `?paper=` shares a paper). Keyboard focus on a paper row previews its neighbours, and so does pointing at a row on desktop (#140), through the list → map linking below: the preview follows the row the pointer actually moves over and clears when the reading line takes over (a wheel scroll, leaving the list), so scrolling never dims the map. Marks never take pointer events and never change the brush; mid-animation they stay hidden and fade in as the motion settles. Live and aligned projections use the drawn coordinates.
- **List → map linking** (#136, desktop only, where the sticky map stays beside the list): the paper the reader is looking at gets a 2px ink ring (on a 5px background halo, just outside the largest dot) on the map, and its row a 3px `primary` rule in the left gutter. While scrolling it is the row crossing a reading line at 40% of the viewport's height. An explicit choice holds instead: a row the pointer actually moves over, a row with keyboard focus, or a paper pinned on the map (click/tap scrolls the list to it); it lasts until the reader scrolls on purpose (wheel, touch, scroll keys), the pointer leaves the list or focus leaves it, so scrolls the page makes itself never move the ring to another paper. Nothing until the reader scrolls, points or tabs; a map redrawn mid-reading (projection, colors, filters) picks it up again at once, and new list rows get the rule back (a held paper that left the list gives way to the reading line). A paper not on the map draws no ring. Stacked layouts skip it (the map has scrolled away). The ring sits above the points but under the neighbour preview and the query marker; like them it never takes the pointer and fades in after a motion.
- **Details mini-map** (#101): in paper details, under "Related papers" and above their list, a small map of the paper's neighbourhood: 320×213 (3:2) in the panel, the panel's full width on phones; `outline` hairline, `rounded.md`, no axes, no legend. Zoom: centered on the paper, covering its 15 nearest papers on the map plus 20% padding, the same data units per pixel on both axes (distances read the same in every direction). The paper: `primary` dot in a 2.5px ink ring; its related papers (the 10 listed) `viz-neutral`; every other paper `viz-dim`; topic labels inside the zoom (ink on a background halo, 10px). **Hover or keyboard focus on a related row** (and on My Papers' ✨ recommended rows while a details panel is open) draws a 1.5px ink line from the paper to it, a 2px ink ring on it and one `primary` ring pulse (700 ms), and, if it is outside the zoom, zooms out around the same center to include it (half a Speed step, cubic ease-in-out); leaving goes back. Off when map animation is off (default under `prefers-reduced-motion`): it jumps, no pulse. **Click or tap** a dot (nearest within 16px) opens that paper's details (same `?paper=` route). It is one `role="img"` with a summary label ("Map neighbourhood of “…”: 8 related papers nearby, 2 far on the map"; nearby = inside the default zoom). A muted note under it says map distances can mislead and links to About → Map reliability. Explore uses the map's current projection and alignment; My Papers and Researchers use the default projection. Drawn once per panel (canvas), the zoom and highlight change through Vega signals; redrawn on a theme change; hidden in print.
- **Query marker** (#100): with a search or My research, a **"★ Your search"** / **"★ My research"** marker shows where it lands on the map (one per abstract, numbered "★ My research 1", "2"…, when there are several). Position: an out-of-sample placement by nearest neighbours (`src/lib/placeQuery.js`), since UMAP/t-SNE have no transform for new points in the browser: the 10 papers on the map most similar to the query embedding, their drawn (filtered, live or aligned) positions averaged with weights exp((s − s_max) / 0.05), so the closest matches dominate and a paper's own text lands on its own dot. The marker is always inside the points' extent (it never changes the scales). **Similarity terrain** (#182, replacing #167's Strong-match area): the map drawn as a **topographic map whose height is the match % to the query** (the score in the list), as **nested filled bands**. On a 4px grid (running 50px past the plot, so terrain at its edge falls off instead of being cut, #181) each cell holds the **highest nearby score**: the max over the shown papers of score × a Gaussian of the distance (**25px**, 1 at the dot). It is an upper envelope, so every paper's own score is the height at its dot, the bands nest around strong papers and merge where Good papers cluster, and empty space stays flat. **It is an estimate between papers:** the bands say how close you are to a paper that matches that well, not that papers there match. **Levels:** one band every **5 points from the Good cut up to the best visible score** (searches 30%, 35%, 40%, …; My research from its own Good cut in 5-point steps). It replaced a Gaussian-weighted average of nearby scores (first #182 draft), where weak neighbours pulled every Good paper down, so the terrain was tiny and searches whose Good matches are scattered ("Perception" on VIS 2026) drew nothing; on VIS 2026 (283 papers, 1280×1323) the bands now show 7 levels for Volume rendering, 3 for Perception, 5 for Data literacy, 4 for a My research abstract. Cost: the field 0.6–1.5 ms, the whole placement about 3 ms, nothing per frame. It is **one SVG filled path per level, stacked from the lowest up, in a layer that is the map's bottom-most** (before vega-embed's box: under the legend, the points, topic labels, leader lines and paper labels, so it never covers a dot or text); drawn once per placement, never per animation frame; hidden mid-motion and fading in as it settles; faded at the layer's border (16px) where it meets the page's margins or a clipping box. Styling, a quiet hypsometric tint: each band a muted `primary` (70% `primary`, 30% `on-surface-muted`) at 7% opacity in light mode, 13% in dark (`--terrain-alpha`), so each level up adds a little more tint, with a faint 0.5px edge (14%) so neighbouring levels read apart; no level labels. The **★ sits at the highest peak** (the best visible paper's dot, inside the top band); with no band above Good it sits on the top match's dot, never in empty space. Marks, quiet: the terrain and a 13px `primary` ★ **under the points**; its name ("Your search", 11px semibold `primary` on a background halo) **above everything, topic labels included**, so it is never hidden, on the first free side of the ★ (above, below, right, left, then its corners; then just past a topic label near it, below, right, above or left within 70px, unless a spot by the ★ is covered by no more than a 3px strip; the least covered if none is free) so it never crosses a topic label; no diamond. Paper labels avoid the ★ and its name. Its marks never take the pointer: within 14px of the marker the tooltip shows "Your search: “…”", "approximate (from its 10 most similar papers)" and its 3 nearest papers (each on its own row, with similarity), and thin 1px `primary` lines run to its 10 nearest papers, drawn over the points; a paper's nearest-neighbour preview is suppressed there. Hidden without a ranking; replaced (no redraw) when the query changes; mid-animation hidden and fading in as the motion settles, like the neighbour marks. No hover on touch: the ★ and the terrain are the information. **Few similar papers visible** (heavy filters: the best visible match is under the Loose cut, or more than 0.10 below the best in the whole program): the ★, its name and the terrain are drawn at 40% of their opacity and the tooltip adds "(few similar papers visible)". Screen readers: a visually hidden `aria-live="polite"` line by the map ("Your search lands near: FADEx; MAPLE; … (approximate)", one sentence per abstract in My research), updated with the marker, never in the URL. Abstracts and their embeddings never leave the browser.
- **Legend** always visible inside the map. Vega's legends (categories, reliability) sit in the top-right corner on `surface` (`outline` border, `rounded.md`, 8px padding). The similarity legend is drawn in the map's **background** (#168): under the points (dots are drawn over it), with no box (no `surface`, no border; title and end labels in `on-surface-muted`, 11/10px), in the plot corner where it covers the least (each paper counts 1, each topic label or terrain outline (a polygon of the lowest band) it overlaps counts 3; top-right, then top-left, bottom-right, bottom-left on ties), 8px from the edges; it stays in its corner, also across redraws, unless another is quieter by at least 2, so it never jumps on a one-dot difference; paper labels still avoid it. Contents: for similarity one **tapered bar** that grows left to right (with oxblood it also strengthens: darker in light mode, brighter in dark), because size and color both echo it (#130): filled with the ramp, its top edge following the real dot diameter (area is linear, so diameter grows as its square root), labelled with fixed ticks spread evenly under it, **"0% · 30% (Good) · 60%+"** (#184: the domain is fixed, so the numbers mean the same in every search; "(Good)" only when the active Good cut is that 30%, i.e. a search with 5+ papers there; with a short query's fallback Good or My research's own cuts, plain "0% · 30% · 60%+"); a flat horizontal ramp otherwise (Reliability: "less reliable / more reliable"; exact values are in the tooltip), or the categories (up to 10 + Other). "◯ In My Papers" sits under the map.
- **Scent bars** in facet lists: 4px bars in `primary` on an `outline` track, with the count as text beside them.
- Charts follow the same tokens; no chart library defaults (Vega/Plot default schemes must be overridden).
- Palettes were validated with the dataviz palette validator (CVD ΔE ≥ 9.2 for the first three categorical slots, all pairs, both themes; all ten on adjacent pairs, see "Color by" for the accepted all-pairs trade-off; sequential ramp monotone, single hue). Light `viz-cat-3` is 2.7:1 on paper, so categories always come with a legend.

## Emoji & Iconography

Emoji are welcome as **meaning markers**, a small fixed set, always followed by text, never alone and never decorative. Exceptions: the award marks in paper rows (#199) are the icon alone, with the full award name as tooltip and accessible name, to keep rows short; and the ❤️ in the footer's "Made with ❤️ by" credit, John's sign-off (see Components → Footer).

| Marker | Meaning                                                                        |
| ------ | ------------------------------------------------------------------------------ |
| 📍     | room                                                                           |
| 👥     | reason: friend (watched person)                                                |
| 🏫     | reason: institution                                                            |
| 🔍     | reason: research topic                                                         |
| ★      | reason: added by hand                                                          |
| 👤     | reason: added from an author (Author filter, "Add N" on a researcher profile) |
| ✨     | reason: recommended ("✨ Like _title of the most similar paper in My Papers_") |
| ⚠      | schedule conflict (only; errors and warnings are plain text)                   |
| 🏆     | award: best paper, best poster, challenge winner                               |
| 🏅     | award: honorable mention, runner-up ("🏅 Honorable mention")                   |
| 🎖️     | award: any other named award (full name in tooltip and details)                |
| 👎     | Not for me: you didn't like the paper (instead of stars)                      |
| ✓      | you attended the paper ("✓ Attended", "✓" after the title in lists)           |
| 💬     | the paper's discussion on Bluesky ("💬 Discussion")                            |
| ★n     | your rating of a paper ("★4" after the title in paper rows and the itinerary, tooltip "Your rating: 4 of 5"; as five stars on the Live page and in paper details, "Your rating") |
| 📱     | shared from a link (the share banner; reason "📱 shared")                      |
| 🆕     | new since the last program update                                              |
| 📝     | your note on the paper ("📝 My note" in details, "📝 Note" on rows)           |

Buttons carry no emoji ("Export JSON", "Share list", "Copy link"), except a marker that names the button's meaning ("🔍 Watch topic"). Line icons, if needed, are 16px, 1.5px stroke, `currentColor`. No icon fonts. No hand-drawn complex SVG in the app. Brand marks (GitHub, Bluesky, Mastodon, LinkedIn, X) appear only in the footer, as inline monochrome SVG from Bootstrap Icons, 14px and filled (not the 16px line style), always beside the platform's name or handle.

## Mobile & At the venue

- **Phone layout is designed, not shrunk:** on Explore the map shows right after search, filters and relevance, then the list; Now first on My Papers during conference hours.
- **Hit targets ≥ 44px** on touch screens (`@media (pointer: coarse)`, plus phone widths), without growing the desktop layout: small controls keep their look and extend their hit area (chip ✕, toast Undo); primary controls in the bottom half of the screen when possible (bottom tab bar, sheets).
- **The Now card answers "where do I go" in two seconds:** room name is the largest text on screen.
- **Sharing on a phone** uses `navigator.share` when available ("Share list"); the QR code is for laptops ("Send to my phone").
- **Works after first load on weak Wi-Fi** (US6.3): My Papers must not depend on the embedding model.
- Map on phones: visible by default (John wants the visualization on his phone), with a "Hide map" toggle. One finger always scrolls the page; two fingers pinch to zoom and pan; a tap on a dot pins its neighbours. A **"Select region" mode button** turns a one-finger drag into brushing (US2.2 on phones) and turns itself off after one selection, so the map never hijacks page scrolling.

## Accessibility

- WCAG 2.2 AA: text ≥ 4.5:1, UI boundaries and focus ≥ 3:1 (all tokens comply; see Colors).
- Visible focus ring: 2px `focus`, 2px offset, on every interactive element.
- Full keyboard use: facet popovers and autocomplete follow the listbox pattern (↑↓, Enter, Esc), `aria-expanded` on facet buttons, toasts in an `aria-live="polite"` region.
- Never color alone: similarity has a legend and per-paper score text; My Papers has a ring + toggle state + label; conflicts have ⚠ + text.
- The map has a text equivalent: the list is the accessible view of the same data.
- Respect `prefers-reduced-motion` and `prefers-color-scheme`.
- Forced colors (Windows High Contrast): custom-drawn controls whose state lives in backgrounds or gradients (checkbox check, select chevron) fall back to `appearance: auto`.

## Building UI: reactive widgets

We prefer **[reactive widgets](https://reactivewidgets.org)** for every interactive UI piece (facet strip, relevance control, map, list, follow toggle, itinerary).

- A widget is a function `widget(data, options) → HTMLElement` whose **`.value`** is the user's selection and which **emits `input`** on user interaction and **updates itself when `.value` is set and an `input` event is dispatched** (so pages can drive it).
- **Independent and reusable:** a widget imports nothing from `src/lib` or the conference config; everything it needs comes in through `data` and `options`. Actions that belong to the app (e.g. Watch) are injected through options/hooks.
- **Styled only with this file's tokens** (CSS custom properties with sensible fallbacks), so it looks right here and can be reused elsewhere.
- Pages compose widgets with `view()` / `Generators.input()`; the pipeline (search → relevance → facets → map → list) is wired in the page or `src/components/`, not inside widgets.
- New widgets start in `src/widgets/`; once proven in production, extract them into their own npm package like `multi-auto-select`.
- Each widget has jsdom tests for its `.value`/`input` contract.

## Checking work

- `npx @google/design.md lint docs/DESIGN.md` after editing this file.
- UI PRs: screenshots at 1600×1000 and 400×860, light theme (plus dark when colors change), and a note of which principle(s) any deviation breaks.
- Reviewers check: tokens only, vocabulary table, counts equal lists, Undo present, no default browser controls, no hidden constraints.

## Decisions (2026-10-29)

Decided by John:

1. Visual direction **A · Proceedings** (over Instrument and Atlas).
2. Filters as a **facet strip**, replacing the "Options" filter drawer; "Options" survives only for view settings, as the nav-level "Map options" drawer (Appearance, Animation, Advanced).
3. UI pieces are **reactive widgets**, independent and token-styled; the facet strip's API lives in its own issue; widgets become npm packages once proven.
4. Emoji are fine as a fixed set of meaning markers.
5. Phone map: region selection through an explicit "Select region" mode.
6. Verb: **"Add to My Papers" / "Remove"** with a ring toggle, not Follow/Unfollow/★. This supersedes the wording in the selection-redesign doc.
7. (2026-10-30) An **Appearance toggle** (Auto · Light · Dark) is OK; Auto follows the OS.
8. (2026-10-30) On phones the **map is visible by default** ("Hide map" to tuck it away), not list-first.

Calls made while writing this file (open to change): map category colors capped at 3 + Other (raised to 10 + Other with a legend highlight, #200); the score histogram leaves the default UI; Size by is removed; blue only for focus; the Day facet is optional; in Stage 1, details expand in place.
