import { expect, test } from "vitest";
import {
  MAX_ZOOM,
  describeView,
  keepWindow,
  scrollHint,
  transformFor,
  windowFor,
  zoomFilter,
  zoomHint,
  zoomOf,
} from "../src/lib/mapZoom.js";

const extent = { x: [0, 10], y: [0, 20] };
const size = { width: 100, height: 200 };

test("MAX_ZOOM is 20", () => expect(MAX_ZOOM).toBe(20));

test("windowFor at identity is the extent", () => {
  expect(windowFor({ k: 1, x: 0, y: 0 }, extent, size)).toEqual(extent);
});

test("windowFor zooms around the pixel origin and flips y", () => {
  // k=2 with pixel (0,0) fixed: the upper-left quarter (high y)
  expect(windowFor({ k: 2, x: 0, y: 0 }, extent, size)).toEqual({
    x: [0, 5],
    y: [10, 20],
  });
});

test("transformFor inverts windowFor", () => {
  const t = { k: 4, x: -120, y: -300 };
  const back = transformFor(windowFor(t, extent, size), extent, size);
  expect(back.k).toBeCloseTo(4);
  expect(back.x).toBeCloseTo(-120);
  expect(back.y).toBeCloseTo(-300);
});

test("keepWindow keeps the area in view at the new extent's shape, shifted inside", () => {
  // 4 × 4 of an 11 × 20 extent: 2.75× on x, 5× on y; the smaller (2.75×) keeps all of it in
  // view: 4 × 7.27, centred on (10, 2), shifted inside
  const w = keepWindow({ x: [8, 12], y: [0, 4] }, { x: [0, 11], y: [0, 20] });
  expect(w.x[0]).toBeCloseTo(7);
  expect(w.x[1]).toBeCloseTo(11);
  expect(w.y[0]).toBeCloseTo(0);
  expect(w.y[1]).toBeCloseTo(20 / 2.75);
});

test("keepWindow falls back to the extent", () => {
  expect(
    keepWindow({ x: [0, 5], y: [0, 5] }, { x: [1, 2], y: [1, 2] }),
  ).toBeNull();
  expect(keepWindow(null, extent)).toBeNull();
  // The old window is wider than the new extent on one axis: no zoom left
  expect(
    keepWindow({ x: [2, 4], y: [-5, 30] }, { x: [0, 10], y: [0, 20] }),
  ).toBeNull();
});

test("keepWindow's window has the extent's shape (one zoom for both axes)", () => {
  const e = { x: [0, 38], y: [0, 19] };
  const w = keepWindow({ x: [4.75, 14.25], y: [4.75, 14.25] }, e);
  expect(zoomOf(w, e)).toBeCloseTo((19 - 0) / (w.y[1] - w.y[0]));
  expect(w).toEqual({ x: [0, 19], y: [4.75, 14.25] });
});

test("zoomOf", () =>
  expect(zoomOf({ x: [0, 2.5], y: [0, 5] }, extent)).toBe(4));

test("zoomFilter: wheel needs ctrl/meta, touch needs two fingers, drags are ours", () => {
  expect(
    zoomFilter({ type: "wheel", ctrlKey: false, metaKey: false }, {}),
  ).toBe(false);
  expect(zoomFilter({ type: "wheel", ctrlKey: true }, {})).toBe(true);
  expect(zoomFilter({ type: "wheel", metaKey: true }, {})).toBe(true);
  expect(zoomFilter({ type: "touchstart", touches: { length: 1 } }, {})).toBe(
    false,
  );
  expect(
    zoomFilter(
      { type: "touchstart", touches: { length: 2 } },
      { selectMode: true },
    ),
  ).toBe(true);
  expect(zoomFilter({ type: "mousedown", button: 0 }, {})).toBe(false);
  expect(zoomFilter({ type: "dblclick" }, {})).toBe(true);
  expect(zoomFilter({ type: "dblclick", shiftKey: true }, {})).toBe(false);
});

test("hint copy", () => {
  expect(zoomHint({ mac: true })).toBe(
    "Drag to move · ⌘ + scroll or pinch to zoom",
  );
  expect(zoomHint({ mac: false })).toBe(
    "Drag to move · Ctrl + scroll or pinch to zoom",
  );
  expect(zoomHint({ phone: true })).toBe("Pinch with two fingers to zoom");
  expect(scrollHint({ mac: true })).toBe("Use ⌘ + scroll to zoom the map");
  expect(scrollHint({ mac: false })).toBe("Use Ctrl + scroll to zoom the map");
  expect(scrollHint({ phone: true })).toBe("Use two fingers to zoom the map");
});

test("describeView", () => {
  expect(describeView(extent, extent)).toBe("Showing the whole map");
  expect(describeView({ x: [0, 2.5], y: [15, 20] }, extent)).toBe(
    "Zoomed in 4×, showing the upper left of the map",
  );
  expect(describeView({ x: [3.75, 6.25], y: [7.5, 12.5] }, extent)).toBe(
    "Zoomed in 4×, showing the centre of the map",
  );
  expect(describeView({ x: [7.5, 10], y: [0, 5] }, extent)).toBe(
    "Zoomed in 4×, showing the lower right of the map",
  );
});

test("a map of one point (no extent) is the whole map, never NaN×", () => {
  const point = { x: [1, 1], y: [2, 2] };
  expect(zoomOf(point, point)).toBe(1);
  expect(describeView(point, point)).toBe("Showing the whole map");
});

test("Escape ends Select region only when it's the topmost thing open", async () => {
  const { endsSelectMode } = await import("../src/lib/mapZoom.js");
  const esc = (extra = {}) => ({
    key: "Escape",
    defaultPrevented: false,
    ...extra,
  });
  expect(endsSelectMode(esc(), { selectMode: true })).toBe(true);
  expect(endsSelectMode(esc(), { selectMode: false })).toBe(false);
  expect(endsSelectMode({ key: "Enter" }, { selectMode: true })).toBe(false);
  // Paper details are above it: Esc closes them first
  expect(endsSelectMode(esc(), { selectMode: true, detailOpen: true })).toBe(
    false,
  );
  // Something else already took this Esc
  expect(
    endsSelectMode(esc({ defaultPrevented: true }), { selectMode: true }),
  ).toBe(false);
});
