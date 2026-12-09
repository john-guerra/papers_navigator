# Explore map: zoom and pan, with labels that follow — design

Status: approved by John, 2026-12-03. Branch: `issue-228-chi2026-support` (John asked to build it there).

## Why

CHI 2026 has 30 topics and ~2,800 items on one map; at the default zoom about 22 topic labels and ~30 paper labels fit, so most of the map's detail is hidden. John wants to zoom into an area and read it: topic labels and paper labels (the smart-labels overlay) move with the map and more of them appear as you zoom in. Explore's design principle is "overview first, zoom and filter, then details on demand" (DESIGN.md); the map has the overview and the filter, not the zoom.

## Goals

1. Zoom and pan the Explore map with a mouse, a trackpad and touch.
2. Topic labels and paper labels move with their points during the gesture, and are re-chosen as the view changes: zooming in shows more of both; zooming out fewer.
3. The page says how to zoom.
4. Region selection keeps working.
5. Smooth enough on a slow phone (measured, below).

## Non-goals

- Rewriting the map in plain d3 or canvas. A spike (below) showed Vega keeps up.
- Zoom in the details mini-map, My Papers, Researchers, Live or any other use of the map widget: Explore only (the widget gets an opt-in option).
- Zoom in the URL or share links; zoom isn't saved between visits.
- Changing how "Color by" assigns colours. Colours stay fixed for the whole program while zoomed (John, 2026-12-03).

## Anti-goals

- The map must never take over page scrolling: a plain wheel or one-finger swipe over the map scrolls the page, as today.
- Labels must not flicker or jump between frames. They move continuously; the set of labels changes a few times a second at most.
- A selection must not be lost or shifted by zooming.

## Decisions (John)

- **Drag pans, like Google Maps.** Region selection becomes a mode on desktop too, as it already is on phones.
- **Build on the current Vega-Lite map, with d3-zoom.** No rewrite; the spike numbers are below.
- **Labels move and change along with the chart**, continuously, not only when the motion stops.
- **As many paper labels as the screen has room for**, decided by smart-labels (its Voronoi room test and overlaps), at every zoom; the ~30-label cap goes.
- **An overview mini-map, a reactive widget drawn on canvas, outside the map so it never covers it.**
- **The UI tells people how to zoom.**

## Gestures

| Input | Effect |
|---|---|
| Drag (mouse, pen) | Pan |
| ⌘/Ctrl + wheel; trackpad pinch (arrives as ctrl + wheel) | Zoom around the pointer |
| Plain wheel / one-finger swipe | Scrolls the page (not the map); see the hint below |
| Two-finger pinch and drag (touch) | Zoom and pan |
| Double-click | Zoom in ×2 around the point (double-tap on phones isn't supported: one-finger touches scroll the page) |
| Shift + drag | Select a region (shortcut) |
| "Select region" button, then drag | Select a region, then the mode ends (as on phones today) |
| Escape | Ends Select region mode |
| + / − / Reset zoom buttons | Zoom ×2 / ÷2 around the centre; back to the whole map |

- Zoom range: 1× (the whole map) to 20×. Panning stays within the map's extent, so the map can't be panned off-screen.
- In Select region mode, a drag selects (mouse, pen and one finger); wheel and pinch still zoom.
- A selection is stored in data units, so it stays on the same papers while you zoom and pan.
- An existing selection: outside Select region mode a drag over it pans like anywhere else, and a double-click zooms (no longer clears it). It's cleared by its "Map region" chip or a click on empty map space, as today; it's moved by dragging inside it in Select region mode. *(My call.)*
- A click or tap on a point, the nearest-point tooltip and the neighbours card work as before. A drag of less than ~4 px counts as a click, not a pan.

## Telling people how to zoom

- **Map caption:** next to the existing caption, a muted line: desktop "Drag to move · ⌘ + scroll or pinch to zoom" (Ctrl on Windows and Linux); phones "Pinch with two fingers to zoom".
- **Plain scroll over the map** (desktop) shows a brief centred overlay "Use ⌘ + scroll to zoom the map" for ~1.5 s (Google Maps' cooperative gestures); a one-finger swipe on a phone shows "Use two fingers to zoom the map". At most once per 10 s on desktop; on phones only when the swipe starts on the map and at most once per visit, because the map sits in the top half of the screen and ordinary scrolling often starts on it. *(My call.)*
- **Buttons:** "+", "−", "Reset zoom" in the map's action row, next to "Select region". Reset is disabled at 1×. All three have accessible names ("Zoom in on the map" …) and keyboard focus.
- About → Explore gets one sentence on zooming.

## Labels while zooming

- **Topic labels** are part of the Vega chart (data units), so they move with the scales for free. Which ones show (`cullLabels`, by priority = topic size, no overlaps) is recomputed for the current domain at most every ~150 ms during a gesture and once at its end. Labels entering or leaving appear and disappear without a fade (changed 2026-12-03, #240: a fade costs work on every frame of a gesture that is already near its budget on slow phones, Vega reuses the text elements so a CSS fade wouldn't reliably play, and labels change at most every 150 ms).
- **Paper labels** (smart-labels overlay, `attachPaperLabels`): every frame, the labels already shown move to their points' new pixel positions (no re-placement). Re-placement (Voronoi room, priorities, obstacles) runs at most every ~150 ms during a gesture and once at its end, on the points in view only.
- **As many paper labels as the screen has room for, at every zoom: smart-labels decides (John, 2026-12-03).** It gives a label to each paper whose Voronoi cell in pixels has room (`threshold`, 1200 px²) and that doesn't overlap another label or an obstacle. The widget's own cap (`labelBudget`, 1 label per 14,000 px², ~30 on desktop, 8 on a phone; from #99, in DESIGN.md) is removed, at 1× too. Zooming in spreads the points apart, so cells grow and more papers qualify; zooming out, fewer. If a view feels too busy, the knob is smart-labels' `threshold`, not a cap. Pinned paper, strong matches and the query's nearest paper keep their priority. The cap's other use, leaving room for a pinned paper's neighbour percentages (`reserved()`), becomes plain obstacles: the percentages' boxes. Paper labels stay off by default on phones. DESIGN.md's Paper labels entry is updated.
- **Topic label wrapping:** topic labels wrap at about 18 characters per line instead of breaking after every comma, so "Creative, generative, GenAI" takes 2 lines, not 3, and more fit at every zoom. This also applies at 1×.
- Obstacles keep working: paper labels never cover topic labels, the query marker or the legend.

## Overview mini-map (John, 2026-12-03)

- **A reactive widget** (https://reactivewidgets.org, like the project's other widgets): `.value` is the window in view, `{x: [lo, hi], y: [lo, hi]}` in data units. It emits `input` when someone clicks in it (the view centres there) or drags its rectangle (the view pans). Setting `.value` from outside moves the rectangle without emitting. Explore wires it both ways with the map: map gesture → `overview.value = window`; overview `input` → the map pans to it. In `src/widgets/`, with its own jsdom tests.
- **Canvas** for speed (John). The dots are drawn once per map build into an offscreen layer; during a gesture only the rectangle is redrawn on top.
- **Never covers the map (John).** It sits outside the plot, under the map's lower-right corner, on the row of map controls. Its slot is reserved at every zoom, so nothing reflows and the map never resizes, which would rebuild it and drop the selection. At 1× it shows the whole map with the rectangle around all of it, dimmed; above 1× it's at full strength. *(Keeping it visible at 1× is my call: hiding it would leave an empty slot or move the controls.)*
- Content: every paper as a tiny `viz-dim` dot, the papers in colour in their colours, and the view as a `primary` 1.5px rectangle with the outside slightly shaded. About 160×110 px on desktop, 100×70 on phones, in the map's aspect ratio. `outline` hairline, `rounded.sm`.
- Accessible: `role="img"` with a label ("Overview: zoomed in 4×, showing the upper left of the map"); the zoom buttons are the keyboard path.

## State

- 1× is the extent of the papers on the map now (as today: a search or filter that changes the extent animates the domains). Panning is clamped to that extent.
- Zoom survives the map being rebuilt by search, filters, Color by and the label toggles: the same **window in data units** stays in view (the same area of the map), clamped to the new extent; if the new extent fits entirely inside the window, the zoom falls back to 1×. Passed on like the selection is today (`from` / `snapshot`). *(My call: the alternative, keeping the relative transform, would show a different area after a search.)*
- Reset zoom goes back to 1× of the current extent.
- Zoom resets on a projection change (UMAP / t-SNE / PCA), which animates to the new layout, and on Reset zoom.
- "Hide map" / "Show map" on phones keeps the zoom.

## Approaches considered

| | Approach | Why not / why |
|---|---|---|
| A | Vega-Lite's built-in scale binding (`bind: "scales"`) | No touch pinch; its drag fights the brush. Little code, but fails the phone half. |
| **B** | **d3-zoom setting the x/y domains through Vega params (chosen)** | Every gesture, including pinch; keeps all of the widget's layers. |
| C | CSS-scaling the SVG | Text and dots grow with the zoom; selection coordinates break. |
| D | Rewrite the map in d3/canvas | Weeks of regression risk on the most-used view; the spike shows it isn't needed for speed. |

**Spike (throwaway, preview copy, 2026-12-03).** d3-zoom drove `zx0..zy1` params bound to the scale domains. Map update per frame: 4 ms desktop; 16–19 ms with the CPU 4× slower, at 1600×1000 and 400×860; frame time p90 33–34 ms (≈30 fps worst), median 9 ms. Overlays weren't updated in the spike. Two findings:
- Vega cancels the mouse events d3-zoom uses for dragging, so the pan is built on pointer events and calls d3-zoom's `translateBy`. Wheel, double-click and touch go through d3-zoom.
- Vega-Lite accepts `domain: [{expr}, {expr}]` with params, so no Vega spec patching is needed.

## Acceptance

- At 1× with paper labels on, more labels than today wherever there's room (no cap); none overlap.
- The overview never overlaps the map; its rectangle tracks the view during a gesture; a click in it moves the view there and its `.value`/`input` follow the reactive widget contract (tested in jsdom).
- The gestures table, checked in Chrome at 1600×1000 and 400×860, including touch emulation.
- With the CPU 4× slower at 400×860, a 1 s pinch-like zoom with topic and paper labels on: frame-time p90 ≤ 34 ms, and no label re-placement over ~150 ms on the main thread. Measured the same way as the spike and recorded in the PR.
- A selection made at 1× still covers the same papers at 5×, and after Reset.
- Plain wheel over the map scrolls the page and shows the hint; a one-finger swipe on a phone scrolls the page.
- Zoom survives a new search; resets on a projection change.
- VIS (no zoom-specific config) gets the same behaviour; nothing is conference-specific.
- DESIGN.md's Map section documents gestures, buttons and hint copy (and is linted).

## Left to the builder

- Exact placement and styling of the buttons and hint within DESIGN.md's tokens.
- How the throttled re-cull of topic labels feeds Vega: a data update to the labels' dataset, or a param.
- How paper label positions are moved each frame (an SVG transform on the overlay group, or per-label updates), as long as leader lines stay attached.
- Unit tests for the pure parts: transform → domains, the gesture filter, the cap lifted above 1×, the new wrap. Widget tests in jsdom for the buttons and the brush.
