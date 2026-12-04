// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mapZoomControls } from "../src/components/mapZoomControls.js";
import { MapOverview } from "../src/widgets/mapOverview.js";

const extent = { x: [0, 10], y: [0, 10] };

/** A stand-in for the zoomable map: an element with a `zoom` controller that records calls. */
const fakeMap = () => {
  const map = document.createElement("div");
  let k = 1;
  map.zoom = {
    k: () => k,
    zoomBy: vi.fn((f) => (k = Math.max(1, k * f))),
    reset: vi.fn(() => (k = 1)),
    set: vi.fn(),
  };
  map.emitZoom = (window, kk, gesture = "end") => {
    k = kk;
    map.dispatchEvent(
      new CustomEvent("zoom", { detail: { window, k: kk, gesture } }),
    );
  };
  document.body.append(map);
  return map;
};
const button = (controls, label) =>
  controls.buttons.querySelector(`[aria-label="${label}"]`);
const hintShown = (map) =>
  map.querySelector(".map-scroll-hint")?.classList.contains("is-shown") ??
  false;

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
});

describe("map zoom controls", () => {
  it("buttons have accessible names and visible text", () => {
    const controls = mapZoomControls(fakeMap(), { mac: true });
    expect(button(controls, "Zoom in on the map").textContent).toBe("+");
    expect(button(controls, "Zoom out on the map").textContent).toBe("−");
    expect(button(controls, "Reset map zoom").textContent).toBe("Reset zoom");
  });

  it("+ and − zoom by 2 and Reset is disabled at 1×", () => {
    const map = fakeMap();
    const controls = mapZoomControls(map, { mac: true });
    const reset = button(controls, "Reset map zoom");
    expect(reset.disabled).toBe(true);
    button(controls, "Zoom in on the map").click();
    expect(map.zoom.zoomBy).toHaveBeenLastCalledWith(2);
    button(controls, "Zoom out on the map").click();
    expect(map.zoom.zoomBy).toHaveBeenLastCalledWith(0.5);
    map.emitZoom({ x: [0, 5], y: [0, 5] }, 2);
    expect(reset.disabled).toBe(false);
    reset.click();
    expect(map.zoom.reset).toHaveBeenCalled();
    map.emitZoom(extent, 1);
    expect(reset.disabled).toBe(true);
  });

  it("the hint says how to zoom on this device", () => {
    expect(mapZoomControls(fakeMap(), { mac: true }).hint.textContent).toBe(
      "Drag to move · ⌘ + scroll or pinch to zoom",
    );
    expect(mapZoomControls(fakeMap(), { mac: false }).hint.textContent).toBe(
      "Drag to move · Ctrl + scroll or pinch to zoom",
    );
    expect(mapZoomControls(fakeMap(), { phone: true }).hint.textContent).toBe(
      "Pinch with two fingers to zoom",
    );
  });

  it("map zoom events move the overview without it emitting", () => {
    const map = fakeMap();
    const overview = MapOverview([], { extent, width: 100, height: 100 });
    let inputs = 0;
    overview.addEventListener("input", () => inputs++);
    mapZoomControls(map, { overview });
    map.emitZoom({ x: [0, 5], y: [5, 10] }, 2, "move");
    expect(overview.value).toEqual({ x: [0, 5], y: [5, 10] });
    expect(inputs).toBe(0);
  });

  it("overview input sets the map window", () => {
    const map = fakeMap();
    const overview = MapOverview([], { extent, width: 100, height: 100 });
    mapZoomControls(map, { overview });
    overview.value = { x: [2, 7], y: [2, 7] };
    overview.dispatchEvent(new Event("input"));
    expect(map.zoom.set).toHaveBeenCalledWith({ x: [2, 7], y: [2, 7] });
  });

  it("a plain wheel shows the scroll hint for 1.5 s, at most once per 10 s", () => {
    const map = fakeMap();
    mapZoomControls(map, { mac: true });
    const wheel = (extra = {}) =>
      map.dispatchEvent(
        new WheelEvent("wheel", { bubbles: true, deltaY: 50, ...extra }),
      );
    wheel({ ctrlKey: true });
    expect(hintShown(map)).toBe(false);
    wheel();
    expect(hintShown(map)).toBe(true);
    expect(map.querySelector(".map-scroll-hint").textContent).toBe(
      "Use ⌘ + scroll to zoom the map",
    );
    vi.advanceTimersByTime(1600);
    expect(hintShown(map)).toBe(false);
    wheel();
    expect(hintShown(map)).toBe(false);
    vi.advanceTimersByTime(10000);
    wheel();
    expect(hintShown(map)).toBe(true);
  });

  it("a one-finger swipe that starts on the map shows the phone hint once per visit", () => {
    const visit = {};
    const swipe = (map) => {
      const touch = (type, n) => {
        const event = new Event(type, { bubbles: true });
        event.touches = { length: n };
        map.dispatchEvent(event);
      };
      touch("touchstart", 1);
      touch("touchmove", 1);
    };
    const first = fakeMap();
    mapZoomControls(first, { phone: true, visit });
    swipe(first);
    expect(hintShown(first)).toBe(true);
    expect(first.querySelector(".map-scroll-hint").textContent).toBe(
      "Use two fingers to zoom the map",
    );
    // A rebuilt map in the same visit
    const second = fakeMap();
    mapZoomControls(second, { phone: true, visit });
    swipe(second);
    expect(hintShown(second)).toBe(false);
  });

  it("dispose stops listening", () => {
    const map = fakeMap();
    const overview = MapOverview([], { extent, width: 100, height: 100 });
    const controls = mapZoomControls(map, { overview });
    controls.dispose();
    map.emitZoom({ x: [0, 5], y: [5, 10] }, 2);
    expect(overview.value).toEqual(extent);
  });
});
