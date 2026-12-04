// Explore's zoom controls (docs/superpowers/specs/2026-12-03-map-zoom-design.md): the + / − /
// Reset zoom buttons, the line that says how to zoom, the overview kept in step with the map
// both ways, and the brief "Use ⌘ + scroll to zoom the map" overlay when someone scrolls (or,
// on a phone, swipes with one finger) over the map without zooming.
import { scrollHint, zoomHint } from "../lib/mapZoom.js";

/** How long the scroll overlay shows, and the least time between two on desktop (ms). */
export const SCROLL_HINT_MS = 1500;
export const SCROLL_HINT_EVERY_MS = 10000;

// Phones get the overlay once per page visit, across map rebuilds
const pageVisit = {};

const button = (text, label, onClick) => {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "btn-secondary map-zoom-button";
  b.textContent = text;
  b.setAttribute("aria-label", label);
  b.addEventListener("click", onClick);
  return b;
};

/**
 * Controls for a zoomable BrushableScatterPlot `map` (its `zoom` controller and `zoom` events).
 * `overview` is a MapOverview to keep in step (optional); `phone` and `mac` pick the hint copy;
 * `visit` remembers the phone overlay for the page visit. Returns {buttons, hint, dispose}.
 */
export function mapZoomControls(
  map,
  { overview = null, phone = false, mac = false, visit = pageVisit } = {},
) {
  const buttons = document.createElement("span");
  buttons.className = "map-zoom";
  const reset = button("Reset zoom", "Reset map zoom", () => map.zoom.reset());
  buttons.append(
    button("+", "Zoom in on the map", () => map.zoom.zoomBy(2)),
    button("−", "Zoom out on the map", () => map.zoom.zoomBy(0.5)),
    reset,
  );
  const sync = (k) => (reset.disabled = k <= 1.001);
  sync(map.zoom.k());

  const hint = document.createElement("span");
  hint.className = "map-hint";
  hint.textContent = zoomHint({ phone, mac });

  const onZoom = (event) => {
    sync(event.detail.k);
    if (overview) overview.value = event.detail.window;
  };
  map.addEventListener("zoom", onZoom);
  const onOverview = () => map.zoom.set(overview.value);
  overview?.addEventListener("input", onOverview);

  // The overlay: inside the map, never takes the pointer, hidden from screen readers (the hint
  // line already says it)
  const overlay = document.createElement("div");
  overlay.className = "map-scroll-hint";
  overlay.setAttribute("aria-hidden", "true");
  overlay.textContent = scrollHint({ phone, mac });
  map.append(overlay);
  let hideTimer = null;
  let lastShown = -Infinity;
  const show = () => {
    overlay.classList.add("is-shown");
    clearTimeout(hideTimer);
    hideTimer = setTimeout(
      () => overlay.classList.remove("is-shown"),
      SCROLL_HINT_MS,
    );
  };
  const onWheel = (event) => {
    if (event.ctrlKey || event.metaKey) return;
    const now = Date.now();
    if (now - lastShown < SCROLL_HINT_EVERY_MS) return;
    lastShown = now;
    show();
  };
  let oneFinger = false;
  const onTouchStart = (event) => (oneFinger = event.touches?.length === 1);
  const onTouchMove = (event) => {
    if (!oneFinger || event.touches?.length !== 1 || visit.scrollHint) return;
    visit.scrollHint = true;
    show();
  };
  if (phone) {
    map.addEventListener("touchstart", onTouchStart, { passive: true });
    map.addEventListener("touchmove", onTouchMove, { passive: true });
  } else map.addEventListener("wheel", onWheel, { passive: true });

  const dispose = () => {
    map.removeEventListener("zoom", onZoom);
    overview?.removeEventListener("input", onOverview);
    map.removeEventListener("wheel", onWheel);
    map.removeEventListener("touchstart", onTouchStart);
    map.removeEventListener("touchmove", onTouchMove);
    clearTimeout(hideTimer);
    overlay.remove();
  };
  return { buttons, hint, dispose };
}
