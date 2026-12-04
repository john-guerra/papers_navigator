// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import {
  BrushableScatterPlot,
  scatterSpec,
} from "../src/widgets/brushableScatterPlot.js";

// 20 × 20 papers on a 0..19 grid; the plot is 400 × 300 with 10 px scale padding, so the data
// spans 380 × 280 px
const grid = Array.from({ length: 400 }, (_, i) => ({
  id: `p${i}`,
  x: i % 20,
  y: Math.floor(i / 20),
}));
const inner = { width: 380, height: 280 };
// The grid with an empty band (x 5..14): a click at x 9.5 is far from every point
const gapped = grid.filter((d) => d.x < 5 || d.x > 14);

const make = async (options = {}, data = grid) => {
  const widget = await BrushableScatterPlot(data, {
    renderer: "svg",
    width: 400,
    height: 300,
    zoom: true,
    ...options,
  });
  document.body.append(widget);
  return widget;
};
const surface = (widget) => widget.querySelector(".marks");
const pointer = (type, x, y, extra = {}) =>
  new PointerEvent(type, {
    bubbles: true,
    cancelable: true,
    clientX: x,
    clientY: y,
    pointerId: 1,
    pointerType: "mouse",
    button: 0,
    ...extra,
  });
const drag = async (widget, [x0, y0], [x1, y1], extra = {}) => {
  const el = surface(widget);
  // On the plot's background, as in a browser: Vega's brush only starts on an item of the plot
  const start = el.querySelector("path.background") ?? el;
  start.dispatchEvent(pointer("pointerdown", x0, y0, extra));
  el.dispatchEvent(pointer("pointermove", (x0 + x1) / 2, (y0 + y1) / 2, extra));
  el.dispatchEvent(pointer("pointermove", x1, y1, extra));
  el.dispatchEvent(pointer("pointerup", x1, y1, extra));
  await widget.zoom.idle();
};
const close = (a, b) => {
  expect(a.x[0]).toBeCloseTo(b.x[0]);
  expect(a.x[1]).toBeCloseTo(b.x[1]);
  expect(a.y[0]).toBeCloseTo(b.y[0]);
  expect(a.y[1]).toBeCloseTo(b.y[1]);
};
const extent = { x: [0, 19], y: [0, 19] };

afterEach(() => document.body.replaceChildren());

describe("map zoom (opt-in)", () => {
  it("no zoom controller without the option", async () => {
    const widget = await make({ zoom: false });
    expect(widget.zoom).toBeUndefined();
  });

  it("starts at the whole extent, k 1", async () => {
    const widget = await make();
    close(widget.zoom.window(), extent);
    expect(widget.zoom.k()).toBe(1);
    close(widget.zoom.extent(), extent);
  });

  it("zoomBy(2) halves the window around the centre", async () => {
    const widget = await make();
    await widget.zoom.zoomBy(2);
    close(widget.zoom.window(), { x: [4.75, 14.25], y: [4.75, 14.25] });
    expect(widget.view.signal("zx0")).toBeCloseTo(4.75);
    expect(widget.view.signal("zy1")).toBeCloseTo(14.25);
    expect(widget.zoom.k()).toBeCloseTo(2);
  });

  it("reset returns to the extent and k 1", async () => {
    const widget = await make();
    await widget.zoom.zoomBy(4);
    await widget.zoom.reset();
    close(widget.zoom.window(), extent);
    expect(widget.zoom.k()).toBeCloseTo(1);
  });

  it("never zooms out past the whole map nor in past 20×", async () => {
    const widget = await make();
    await widget.zoom.zoomBy(0.5);
    expect(widget.zoom.k()).toBeCloseTo(1);
    await widget.zoom.zoomBy(100);
    expect(widget.zoom.k()).toBeCloseTo(20);
  });

  it("set(window) shows that window", async () => {
    const widget = await make();
    await widget.zoom.set({ x: [2, 6.75], y: [10, 14.75] });
    close(widget.zoom.window(), { x: [2, 6.75], y: [10, 14.75] });
  });

  it("pans by drag", async () => {
    const widget = await make();
    await widget.zoom.zoomBy(2);
    const before = widget.zoom.window();
    await drag(widget, [200, 150], [250, 150]);
    const after = widget.zoom.window();
    // 50 px at 2× over 380 px of a 19-unit extent
    const shift = (50 / 2 / inner.width) * 19;
    expect(after.x[0]).toBeCloseTo(before.x[0] - shift);
    expect(after.y[0]).toBeCloseTo(before.y[0]);
  });

  it("a short press is a click, not a pan", async () => {
    const widget = await make();
    await widget.zoom.zoomBy(2);
    const before = widget.zoom.window();
    await drag(widget, [200, 150], [203, 150]);
    close(widget.zoom.window(), before);
  });

  it("a shift+drag doesn't pan (it brushes)", async () => {
    const widget = await make();
    await widget.zoom.zoomBy(2);
    const before = widget.zoom.window();
    await drag(widget, [100, 100], [200, 200], { shiftKey: true });
    close(widget.zoom.window(), before);
  });

  it("a shift+drag selects a region", async () => {
    const widget = await make();
    await drag(widget, [100, 100], [200, 200], { shiftKey: true });
    await widget.view.runAsync();
    expect(widget.brush()).not.toBeNull();
  });

  it("in select mode a plain drag (mouse or one finger) selects a region", async () => {
    for (const pointerType of ["mouse", "touch"]) {
      const widget = await make();
      widget.zoom.setSelectMode(true);
      await drag(widget, [100, 100], [200, 200], { pointerType });
      await widget.view.runAsync();
      expect(widget.brush(), pointerType).not.toBeNull();
      document.body.replaceChildren();
    }
  });

  it("doesn't pan in select mode", async () => {
    const widget = await make();
    await widget.zoom.zoomBy(2);
    widget.zoom.setSelectMode(true);
    const before = widget.zoom.window();
    await drag(widget, [100, 100], [200, 200]);
    close(widget.zoom.window(), before);
  });

  it("the brush starts only with Shift or in select mode, never moves with a plain drag, and double-click doesn't clear it", () => {
    const spec = scatterSpec(grid, { zoom: true });
    const brush = [spec, ...(spec.layer ?? [])]
      .flatMap((l) => l.params ?? [])
      .find((p) => p.name === "drag").select;
    expect(brush.on).toContain("event.shiftKey || event.selectRegion");
    expect(brush.translate).toContain("event.shiftKey || event.selectRegion");
    expect(brush.zoom).toBe(false);
    expect(brush.clear).toBe(false);
    const top = spec.params ?? [];
    expect(top.find((p) => p.name === "selectMode")).toEqual({
      name: "selectMode",
      value: false,
    });
  });

  it("keeps the brush on the same papers across zoom", async () => {
    const widget = await make();
    // drag_x / drag_y hold data units (drag_x_1 / drag_y_1 the pixels)
    await widget.view
      .signal("drag_x", [3, 8])
      .signal("drag_y", [5, 12])
      .runAsync();
    const ids = () => widget.value.brushed.map((d) => d.id).sort();
    const selected = ids();
    expect(selected.length).toBe(6 * 8);
    await widget.zoom.zoomBy(3);
    expect(ids()).toEqual(selected);
    await widget.zoom.reset();
    expect(ids()).toEqual(selected);
  });

  it("a click on empty map space clears the brush", async () => {
    const widget = await make({}, gapped);
    const sx = widget.view.scale("x");
    const sy = widget.view.scale("y");
    // drag_x / drag_y hold data units (drag_x_1 / drag_y_1 the pixels)
    await widget.view
      .signal("drag_x", [3, 8])
      .signal("drag_y", [5, 12])
      .runAsync();
    expect(widget.brush()).not.toBeNull();
    // Between grid points: (0.5, 0.5) data units from the nearest
    const [ox, oy] = widget.view.origin();
    const el = surface(widget);
    el.dispatchEvent(
      new MouseEvent("click", {
        bubbles: true,
        clientX: ox + sx(9.5),
        clientY: oy + sy(9.5),
      }),
    );
    // Cleared once it's clear it wasn't the first half of a double-click
    await new Promise((r) => setTimeout(r, 350));
    expect(widget.brush()).toBeNull();
  });

  it("wheel without ctrl does nothing; with ctrl zooms", async () => {
    const widget = await make();
    const el = surface(widget);
    const wheel = (extra) =>
      el.dispatchEvent(
        new WheelEvent("wheel", {
          bubbles: true,
          cancelable: true,
          clientX: 200,
          clientY: 150,
          deltaY: -100,
          ...extra,
        }),
      );
    wheel({});
    await widget.zoom.idle();
    expect(widget.zoom.k()).toBe(1);
    wheel({ ctrlKey: true });
    await widget.zoom.idle();
    expect(widget.zoom.k()).toBeGreaterThan(1);
  });

  it("zoom is ignored while animating", async () => {
    const first = await make();
    const moved = grid.map((d) => ({ ...d, x: d.x * 2 }));
    const second = await make(
      { from: first, animate: { duration: 10000 } },
      moved,
    );
    await second.zoom.zoomBy(2);
    expect(second.zoom.k()).toBe(1);
    second.stop();
  });

  it("touch-action follows select mode", async () => {
    const widget = await make();
    expect(surface(widget).style.touchAction).toBe("pan-y");
    widget.zoom.setSelectMode(true);
    expect(surface(widget).style.touchAction).toBe("none");
    expect(widget.view.signal("selectMode")).toBe(true);
    widget.zoom.setSelectMode(false);
    expect(surface(widget).style.touchAction).toBe("pan-y");
  });

  it("snapshot carries the window and a rebuild keeps it, unless resetZoom", async () => {
    const widget = await make();
    await widget.zoom.zoomBy(2);
    const window = widget.zoom.window();
    expect(widget.snapshot().zoomWindow).toEqual(window);
    const kept = await make({ from: widget });
    close(kept.zoom.window(), window);
    const reset = await make({ from: widget, resetZoom: true });
    close(reset.zoom.window(), extent);
  });

  it("snapshot has no window at 1×", async () => {
    const widget = await make();
    expect(widget.snapshot().zoomWindow).toBeNull();
  });

  it("emits zoom events, the last one with gesture end", async () => {
    const widget = await make();
    const events = [];
    widget.addEventListener("zoom", (e) => events.push(e.detail));
    await widget.zoom.zoomBy(2);
    expect(events.length).toBeGreaterThan(0);
    expect(events.at(-1).gesture).toBe("end");
    expect(events.at(-1).k).toBeCloseTo(2);
    close(events.at(-1).window, widget.zoom.window());
  });

  it("more topic labels fit when zoomed in", async () => {
    // Short labels 1 unit (20 px) apart: at 1× every other one overlaps its neighbour
    const labels = Array.from({ length: 12 }, (_, i) => ({
      text: `T${i}`,
      x: 4 + i,
      y: 9.5,
    }));
    const widget = await make({ labels });
    await widget.zoom.zoomBy(4);
    const w = widget.zoom.window();
    const inside = (rows) =>
      rows.filter((r) => r.x >= w.x[0] && r.x <= w.x[1]).length;
    const zoomed = inside(widget.view.data("topicLabels"));
    await widget.zoom.reset();
    const whole = inside(widget.view.data("topicLabels"));
    expect(zoomed).toBeGreaterThan(whole);
    // Labels outside the window are left out, not pulled inside the plot
    await widget.zoom.zoomBy(4);
    expect(
      widget.view
        .data("topicLabels")
        .every((r) => r.x >= w.x[0] && r.x <= w.x[1]),
    ).toBe(true);
  });

  it("after a rebuild with a different shape, d3 and Vega show the same window", async () => {
    const widget = await make();
    await widget.zoom.zoomBy(2);
    const wider = grid.map((d) => ({ ...d, x: d.x * 2 }));
    const next = await make({ from: widget }, wider);
    const shown = {
      x: [next.view.signal("zx0"), next.view.signal("zx1")],
      y: [next.view.signal("zy0"), next.view.signal("zy1")],
    };
    close(next.zoom.window(), shown);
    // The first gesture continues from there: no jump
    const k = next.zoom.k();
    await next.zoom.zoomBy(1.0001);
    close(next.zoom.window(), shown);
    expect(next.zoom.k()).toBeCloseTo(k, 2);
  });

  it("a ⌘/Ctrl wheel never zooms the page, even at 1× or 20×", async () => {
    const widget = await make();
    const el = surface(widget);
    const wheel = (deltaY) => {
      const event = new WheelEvent("wheel", {
        bubbles: true,
        cancelable: true,
        ctrlKey: true,
        clientX: 200,
        clientY: 150,
        deltaY,
      });
      el.dispatchEvent(event);
      return event.defaultPrevented;
    };
    expect(wheel(100)).toBe(true); // zoom out at 1×
    await widget.zoom.zoomBy(100);
    expect(wheel(-100)).toBe(true); // zoom in at 20×
  });

  it("clips points and topic labels to the plot when zoomable", () => {
    const spec = scatterSpec(grid, {
      zoom: true,
      labels: [{ text: "T", x: 1, y: 1 }],
      width: 400,
      height: 300,
    });
    const marks = (spec.layer ?? [spec]).map((l) => l.mark);
    expect(marks.find((m) => m.type === "point").clip).toBe(true);
    expect(marks.filter((m) => m.type === "text").every((m) => m.clip)).toBe(
      true,
    );
  });

  it("a double-click on empty space zooms without clearing the selection or unpinning", async () => {
    const widget = await make({}, gapped);
    await widget.view
      .signal("drag_x", [3, 8])
      .signal("drag_y", [5, 12])
      .runAsync();
    let unpinned = 0;
    widget.unpinNeighbours = () => unpinned++;
    const [ox, oy] = widget.view.origin();
    const sx = widget.view.scale("x");
    const sy = widget.view.scale("y");
    const at = {
      clientX: ox + sx(9.5),
      clientY: oy + sy(9.5),
      bubbles: true,
    };
    const el = surface(widget);
    el.dispatchEvent(new MouseEvent("click", { ...at, detail: 1 }));
    el.dispatchEvent(new MouseEvent("click", { ...at, detail: 2 }));
    el.dispatchEvent(new MouseEvent("dblclick", { ...at, detail: 2 }));
    await new Promise((r) => setTimeout(r, 350));
    expect(widget.brush()).not.toBeNull();
    expect(unpinned).toBe(0);
  });

  it("re-chooses topic labels for the window when a rebuild's animation ends", async () => {
    const labels = Array.from({ length: 12 }, (_, i) => ({
      text: `T${i}`,
      x: 4 + i,
      y: 9.5,
    }));
    const widget = await make({ labels });
    await widget.zoom.zoomBy(4);
    const w = widget.zoom.window();
    const next = await make(
      { labels, from: widget, animate: { duration: 20 } },
      grid.slice(1),
    );
    await next.finished;
    await new Promise((r) => setTimeout(r, 50));
    const rows = next.view.data("topicLabels");
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.every((r) => r.x >= w.x[0] && r.x <= w.x[1])).toBe(true);
  });
});

describe("search areas follow the zoom", () => {
  it("areaZoomTransform maps where a point was drawn to where the zoomed map shows it", async () => {
    const { areaZoomTransform } =
      await import("../src/widgets/brushableScatterPlot.js");
    // Drawn over x 0..19, y 0..19 into a 380 × 280 box whose top left is at (10, 20)
    const base = {
      left: 10,
      top: 20,
      width: 380,
      height: 280,
      x: [0, 19],
      y: [0, 19],
    };
    const window = { x: [5, 9.75], y: [10, 14.75] };
    const t = areaZoomTransform(base, window);
    const drawn = ([dx, dy]) => [
      base.left + (dx / 19) * 380,
      base.top + 280 - (dy / 19) * 280,
    ];
    const shown = ([dx, dy]) => [
      base.left + ((dx - 5) / 4.75) * 380,
      base.top + 280 - ((dy - 10) / 4.75) * 280,
    ];
    for (const d of [
      [5, 10],
      [9.75, 14.75],
      [7, 12],
    ]) {
      const [px, py] = drawn(d);
      const [ex, ey] = shown(d);
      expect(t.sx * px + t.tx).toBeCloseTo(ex);
      expect(t.sy * py + t.ty).toBeCloseTo(ey);
    }
    expect(areaZoomTransform(base, null)).toEqual({
      sx: 1,
      sy: 1,
      tx: 0,
      ty: 0,
    });
  });

  it("zoomed in, the areas are scaled and clipped to the plot; back at 1× neither", async () => {
    const widget = await make({ query: true });
    await widget.placeQuery([
      {
        label: "★ Your search",
        text: "q",
        nearest: [{ x: 9, y: 9, title: "t", similarity: 0.9 }],
        scores: grid.map((d) => ({
          x: d.x,
          y: d.y,
          score: Math.max(0, 1 - Math.hypot(d.x - 9, d.y - 9) / 4),
        })),
        levels: [0.3, 0.6],
      },
    ]);
    await new Promise((r) => setTimeout(r, 50));
    const layer = widget.querySelector(".query-area");
    const group = layer.querySelector("g");
    expect(group).not.toBeNull();
    await widget.zoom.zoomBy(2);
    expect(group.getAttribute("transform")).toMatch(/^matrix\(2(\.0+\d*)? /);
    expect(layer.style.clipPath).toMatch(/^inset\(/);
    await widget.zoom.reset();
    expect(group.getAttribute("transform")).toMatch(/^matrix\(1 0 0 1 0 0\)$/);
    expect(layer.style.clipPath).toBe("");
  });
});

describe("gesture details (#239)", () => {
  it("after a pan that ends off the map, the next click on the map isn't swallowed", async () => {
    const widget = await make();
    await widget.zoom.zoomBy(2);
    const el = surface(widget);
    el.querySelector("path.background").dispatchEvent(
      pointer("pointerdown", 200, 150),
    );
    el.dispatchEvent(pointer("pointermove", 260, 150));
    // Released over the page, not the map: its click lands elsewhere
    document.body.dispatchEvent(pointer("pointerup", 600, 150));
    document.body.dispatchEvent(
      new MouseEvent("click", { bubbles: true, clientX: 600, clientY: 150 }),
    );
    await widget.zoom.idle();
    await new Promise((r) => setTimeout(r, 0));
    let clicks = 0;
    widget.addEventListener("click", () => clicks++);
    el.dispatchEvent(
      new MouseEvent("click", {
        bubbles: true,
        shiftKey: true,
        clientX: 200,
        clientY: 150,
      }),
    );
    expect(clicks).toBe(1);
  });

  it("a pan's own click is still swallowed", async () => {
    const widget = await make();
    await widget.zoom.zoomBy(2);
    let clicks = 0;
    widget.addEventListener("click", () => clicks++);
    await drag(widget, [200, 150], [260, 150]);
    surface(widget).dispatchEvent(
      new MouseEvent("click", { bubbles: true, clientX: 260, clientY: 150 }),
    );
    expect(clicks).toBe(0);
  });

  it("text on the map (topic labels) can't be selected by a drag", async () => {
    const widget = await make();
    expect(surface(widget).style.userSelect).toBe("none");
  });

  it("a pan during the double-click zoom animation isn't undone by it", async () => {
    const widget = await make();
    const el = surface(widget);
    el.dispatchEvent(
      new MouseEvent("dblclick", { bubbles: true, clientX: 200, clientY: 150 }),
    );
    await new Promise((r) => setTimeout(r, 60));
    await drag(widget, [200, 150], [120, 150]);
    const after = widget.zoom.window();
    await new Promise((r) => setTimeout(r, 400));
    await widget.zoom.idle();
    close(widget.zoom.window(), after);
  });
});

describe("zoomed in, only what's drawn can be hit (#238)", () => {
  it("pointAt ignores a paper outside the plot", async () => {
    const widget = await make();
    await widget.zoom.set({ x: [5, 9.75], y: [5, 8.5] });
    const [ox, oy] = widget.view.origin();
    const rect = surface(widget).getBoundingClientRect();
    const sx = widget.view.scale("x");
    const sy = widget.view.scale("y");
    // The paper at (3, 6) lies well left of the window: off the plot
    const at = [rect.left + ox + sx(3), rect.top + oy + sy(6)];
    expect(sx(3)).toBeLessThan(0);
    expect(widget.pointAt(at[0], at[1], 3)).toBeNull();
    // One inside is still found
    expect(
      widget.pointAt(rect.left + ox + sx(7), rect.top + oy + sy(6), 3)?.id,
    ).toBe("p127");
  });
});

describe("keyboard (#236)", () => {
  const key = (el, k, extra = {}) => {
    const event = new KeyboardEvent("keydown", {
      key: k,
      bubbles: true,
      cancelable: true,
      ...extra,
    });
    el.dispatchEvent(event);
    return event.defaultPrevented;
  };
  // Reached with Tab (no pointer press first)
  const tabTo = (el) => el.focus();

  it("the map can take focus and says what it shows and which keys work", async () => {
    const widget = await make();
    const el = surface(widget);
    expect(el.tabIndex).toBe(0);
    expect(el.getAttribute("aria-label")).toMatch(/whole map/);
    expect(el.getAttribute("aria-label")).toMatch(/arrow keys/i);
    await widget.zoom.zoomBy(2);
    expect(el.getAttribute("aria-label")).toMatch(/Zoomed in 2×/);
  });

  it("arrow keys move the view by a fifth of it, without scrolling the page", async () => {
    const widget = await make();
    await widget.zoom.zoomBy(2);
    const el = surface(widget);
    tabTo(el);
    const before = widget.zoom.window();
    const span = before.x[1] - before.x[0];
    expect(key(el, "ArrowRight")).toBe(true);
    await widget.zoom.idle();
    const right = widget.zoom.window();
    expect(right.x[0]).toBeCloseTo(before.x[0] + span / 5);
    key(el, "ArrowUp");
    await widget.zoom.idle();
    expect(widget.zoom.window().y[0]).toBeGreaterThan(right.y[0]);
  });

  it("+ and − zoom, 0 resets; other keys are left alone", async () => {
    const widget = await make();
    const el = surface(widget);
    tabTo(el);
    key(el, "+");
    await widget.zoom.idle();
    expect(widget.zoom.k()).toBeCloseTo(2);
    key(el, "=");
    await widget.zoom.idle();
    expect(widget.zoom.k()).toBeCloseTo(4);
    key(el, "-");
    await widget.zoom.idle();
    expect(widget.zoom.k()).toBeCloseTo(2);
    key(el, "0");
    await widget.zoom.idle();
    expect(widget.zoom.k()).toBeCloseTo(1);
    expect(key(el, "a")).toBe(false);
    // ⌘/Ctrl + / − / 0 stay the browser's page zoom
    expect(key(el, "+", { metaKey: true })).toBe(false);
    expect(key(el, "0", { ctrlKey: true })).toBe(false);
  });
});

describe("Safari trackpad pinch (#243)", () => {
  // Safari sends GestureEvents (not ctrl + wheel) for a trackpad pinch: scale is cumulative
  const gesture = (el, type, scale, extra = {}) => {
    const event = new Event(type, { bubbles: true, cancelable: true });
    Object.assign(event, { scale, clientX: 200, clientY: 150, ...extra });
    el.dispatchEvent(event);
    return event.defaultPrevented;
  };

  it("zooms the map, never the page", async () => {
    const widget = await make();
    const el = surface(widget);
    expect(gesture(el, "gesturestart", 1)).toBe(true);
    expect(gesture(el, "gesturechange", 1.5)).toBe(true);
    expect(gesture(el, "gesturechange", 3)).toBe(true);
    expect(gesture(el, "gestureend", 3)).toBe(true);
    await widget.zoom.idle();
    expect(widget.zoom.k()).toBeCloseTo(3);
  });

  it("pinching in at 1× still never zooms the page", async () => {
    const widget = await make();
    const el = surface(widget);
    gesture(el, "gesturestart", 1);
    expect(gesture(el, "gesturechange", 0.5)).toBe(true);
    await widget.zoom.idle();
    expect(widget.zoom.k()).toBeCloseTo(1);
  });

  it("on iPhone and iPad (fingers on the screen) d3-zoom's touch pinch does the zooming, not this", async () => {
    const widget = await make();
    const el = surface(widget);
    // Two fingers down, as d3-zoom sees them (it tracks each by identifier)
    const fingers = [
      { identifier: 0, clientX: 150, clientY: 150 },
      { identifier: 1, clientX: 250, clientY: 150 },
    ];
    const touchEvent = (type, touches, changed) => {
      const event = new Event(type, { bubbles: true, cancelable: true });
      Object.assign(event, { touches, changedTouches: changed });
      el.querySelector("path.background").dispatchEvent(event);
    };
    touchEvent("touchstart", fingers, fingers);
    gesture(el, "gesturestart", 1);
    expect(gesture(el, "gesturechange", 3)).toBe(true);
    await widget.zoom.idle();
    expect(widget.zoom.k()).toBeCloseTo(1);
    touchEvent("touchend", [], fingers);
  });
});

describe("keyboard, review fixes (#236)", () => {
  const key = (el, k) => {
    const event = new KeyboardEvent("keydown", {
      key: k,
      bubbles: true,
      cancelable: true,
    });
    el.dispatchEvent(event);
    return event.defaultPrevented;
  };

  it("screen readers hear the map's name: it isn't hidden, its drawing is", async () => {
    const widget = await make();
    const el = surface(widget);
    expect(el.getAttribute("aria-hidden")).toBeNull();
    expect(el.getAttribute("role")).toBe("application");
    expect(el.getAttribute("aria-roledescription")).toBe("map");
    expect(el.children.length).toBeGreaterThan(0);
    for (const child of el.children)
      expect(child.getAttribute("aria-hidden")).toBe("true");
  });

  it("after a mouse press on the map, arrow keys scroll the page as before", async () => {
    const widget = await make();
    await widget.zoom.zoomBy(2);
    const el = surface(widget);
    const before = widget.zoom.window();
    el.querySelector("path.background").dispatchEvent(
      pointer("pointerdown", 200, 150),
    );
    el.focus();
    expect(key(el, "ArrowDown")).toBe(false);
    await widget.zoom.idle();
    close(widget.zoom.window(), before);
  });

  it("at 1× (nothing to move) arrow keys still scroll the page", async () => {
    const widget = await make();
    const el = surface(widget);
    el.focus();
    expect(key(el, "ArrowDown")).toBe(false);
    expect(key(el, "+")).toBe(true);
  });

  it("a press that didn't focus the map doesn't stop a later Tab from taking the keys", async () => {
    const widget = await make();
    await widget.zoom.zoomBy(2);
    const el = surface(widget);
    el.querySelector("path.background").dispatchEvent(
      pointer("pointerdown", 200, 150),
    );
    await new Promise((r) => setTimeout(r, 0));
    el.focus();
    expect(key(el, "ArrowRight")).toBe(true);
  });
});
