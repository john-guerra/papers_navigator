// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import {
  MapOverview,
  drawDots,
  drawWindow,
} from "../src/widgets/mapOverview.js";

const extent = { x: [0, 10], y: [0, 10] };
const size = { width: 100, height: 100 };

/** A 2D context that records the calls made on it. */
const recorder = () => {
  const calls = [];
  const ctx = new Proxy(
    {},
    {
      get: (target, name) =>
        name in target
          ? target[name]
          : (...args) => calls.push([name, ...args]),
      set: (target, name, value) => {
        target[name] = value;
        return true;
      },
    },
  );
  return { ctx, calls };
};

const points = [
  { id: "a", x: 1, y: 1 },
  { id: "b", x: 5, y: 5 },
  { id: "c", x: 9, y: 9 },
];

const make = (options = {}) => {
  const el = MapOverview(points, { extent, ...size, ...options });
  document.body.append(el);
  return el;
};
const at = (el, type, x, y, extra = {}) =>
  el.querySelector("canvas").dispatchEvent(
    new (type === "click" ? MouseEvent : PointerEvent)(type, {
      bubbles: true,
      clientX: x,
      clientY: y,
      pointerId: 1,
      button: 0,
      ...extra,
    }),
  );

afterEach(() => document.body.replaceChildren());

describe("map overview", () => {
  it("drawWindow outlines the window in pixels", () => {
    const { ctx, calls } = recorder();
    drawWindow(ctx, { x: [0, 5], y: [5, 10] }, { extent, ...size });
    expect(calls).toContainEqual(["strokeRect", 0, 0, 50, 50]);
  });

  it("drawDots draws every point once", () => {
    const { ctx, calls } = recorder();
    drawDots(ctx, points, { extent, ...size });
    expect(calls.filter(([name]) => name === "fillRect")).toHaveLength(3);
  });

  it("starts at the whole map, dimmed, described for screen readers", () => {
    const el = make();
    expect(el.value).toEqual(extent);
    expect(el.classList.contains("is-whole")).toBe(true);
    expect(el.getAttribute("role")).toBe("img");
    expect(el.getAttribute("aria-label")).toBe(
      "Overview: Showing the whole map",
    );
  });

  it("a value set from outside doesn't emit", () => {
    const el = make();
    let inputs = 0;
    el.addEventListener("input", () => inputs++);
    el.value = { x: [0, 5], y: [5, 10] };
    expect(inputs).toBe(0);
    expect(el.classList.contains("is-whole")).toBe(false);
    expect(el.getAttribute("aria-label")).toBe(
      "Overview: Zoomed in 2×, showing the upper left of the map",
    );
  });

  it("a click centres the window there", () => {
    const el = make();
    el.value = { x: [0, 5], y: [5, 10] };
    let inputs = 0;
    el.addEventListener("input", () => inputs++);
    at(el, "click", 75, 75);
    expect(el.value).toEqual({ x: [5, 10], y: [0, 5] });
    expect(inputs).toBe(1);
  });

  it("a click is clamped inside the map", () => {
    const el = make();
    el.value = { x: [0, 5], y: [5, 10] };
    at(el, "click", 95, 5);
    expect(el.value).toEqual({ x: [5, 10], y: [5, 10] });
  });

  it("a click at 1× does nothing", () => {
    const el = make();
    let inputs = 0;
    el.addEventListener("input", () => inputs++);
    at(el, "click", 75, 75);
    expect(inputs).toBe(0);
    expect(el.value).toEqual(extent);
  });

  it("dragging the window emits on every move, and the click after it is no jump", () => {
    const el = make();
    el.value = { x: [0, 5], y: [5, 10] };
    const values = [];
    el.addEventListener("input", () => values.push(el.value));
    at(el, "pointerdown", 25, 25);
    at(el, "pointermove", 35, 25);
    at(el, "pointermove", 45, 35);
    at(el, "pointerup", 45, 35);
    at(el, "click", 45, 35);
    expect(values).toHaveLength(2);
    expect(values[0]).toEqual({ x: [1, 6], y: [5, 10] });
    expect(values[1]).toEqual({ x: [2, 7], y: [4, 9] });
  });

  it("update redraws with new points and extent", () => {
    const el = make();
    el.update(points.slice(0, 1), { extent: { x: [0, 20], y: [0, 20] } });
    expect(el.value).toEqual({ x: [0, 20], y: [0, 20] });
  });

  it("while its rectangle is dragged, values from the map don't pull it back (#237)", () => {
    const el = make();
    el.value = { x: [0, 5], y: [5, 10] };
    at(el, "pointerdown", 25, 25);
    at(el, "pointermove", 35, 25);
    // The map's slightly late zoom event, with the window from before this move
    el.value = { x: [0, 5], y: [5, 10] };
    at(el, "pointermove", 45, 25);
    expect(el.value).toEqual({ x: [2, 7], y: [5, 10] });
    at(el, "pointerup", 45, 25);
    // After the drag, the map sets it again
    el.value = { x: [3, 8], y: [5, 10] };
    expect(el.value).toEqual({ x: [3, 8], y: [5, 10] });
  });

  it("zoomed in, a finger on it moves the view instead of scrolling the page (#237)", () => {
    const el = make();
    const canvas = el.querySelector("canvas");
    expect(canvas.style.touchAction).not.toBe("none");
    el.value = { x: [0, 5], y: [5, 10] };
    expect(canvas.style.touchAction).toBe("none");
    el.value = extent;
    expect(canvas.style.touchAction).not.toBe("none");
  });
});
