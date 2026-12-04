// Map zoom (docs/superpowers/specs/2026-12-03-map-zoom-design.md): d3-zoom keeps a pixel
// transform {k, x, y}; the map shows a window of the data extent. A window is
// {x: [lo, hi], y: [lo, hi]} in data units; pixels are [0, width] × [0, height] with y downward.

/** The deepest zoom: 20× the whole map. */
export const MAX_ZOOM = 20;

const span = ([lo, hi]) => hi - lo;

/** The data window shown under a d3-zoom transform. */
export function windowFor(transform, extent, { width, height }) {
  const { k, x: tx, y: ty } = transform;
  const dataX = (px) => extent.x[0] + (px / width) * span(extent.x);
  const dataY = (py) => extent.y[1] - (py / height) * span(extent.y);
  return {
    x: [dataX((0 - tx) / k), dataX((width - tx) / k)],
    y: [dataY((height - ty) / k), dataY((0 - ty) / k)],
  };
}

/** The d3-zoom transform that shows `window` (inverse of windowFor; k from the x span). */
export function transformFor(window, extent, { width, height }) {
  const k = span(extent.x) / span(window.x);
  const px = ((window.x[0] - extent.x[0]) / span(extent.x)) * width;
  const py = ((extent.y[1] - window.y[1]) / span(extent.y)) * height;
  return { k, x: -k * px, y: -k * py };
}

/** One axis of a window moved into the extent's range (it is never wider than the range). */
function keepAxis([lo, hi], [min, max]) {
  const shift = lo < min ? min - lo : hi > max ? max - hi : 0;
  return [lo + shift, hi + shift];
}

/**
 * The window to show after the map changed (e.g. a search): the same area, at one zoom for both
 * axes in the new extent's shape (the map's scales stretch the extent to the plot, so a window
 * of another shape would distort it), the smaller zoom of the two so all of the area stays in
 * view, centred where it was and shifted inside. Null (= 1×, the whole extent) when there is no
 * window or no zoom is left.
 */
export function keepWindow(window, extent) {
  if (!window) return null;
  const k = Math.min(
    span(extent.x) / span(window.x),
    span(extent.y) / span(window.y),
  );
  if (!(k > 1.001)) return null;
  const centred = (w, e) => {
    const c = (w[0] + w[1]) / 2;
    const half = span(e) / k / 2;
    return keepAxis([c - half, c + half], e);
  };
  return { x: centred(window.x, extent.x), y: centred(window.y, extent.y) };
}

/**
 * How far in `window` is zoomed: the extent's x span over the window's (1 = the whole map, also
 * for a map of one point, which has no span).
 */
export const zoomOf = (window, extent) => {
  const k = span(extent.x) / span(window.x);
  return Number.isFinite(k) && k > 0 ? k : 1;
};

/**
 * d3-zoom's filter: the wheel zooms only with ⌘/Ctrl (a trackpad pinch arrives as ctrl + wheel),
 * so plain scrolling scrolls the page; touch only with two or more fingers, so one finger scrolls
 * the page; double-click zooms in unless Shift; mouse and pen drags never (the widget pans itself).
 */
export function zoomFilter(event, { selectMode = false } = {}) {
  void selectMode; // pinch and wheel zoom in Select region mode too
  if (event.type === "wheel") return Boolean(event.ctrlKey || event.metaKey);
  if (event.type.startsWith("touch")) return (event.touches?.length ?? 0) >= 2;
  if (event.type === "dblclick") return !event.shiftKey;
  return false;
}

const modifier = (mac) => (mac ? "⌘" : "Ctrl");

/** The muted line under the map that says how to zoom. */
export const zoomHint = ({ phone = false, mac = false } = {}) =>
  phone
    ? "Pinch with two fingers to zoom"
    : `Drag to move · ${modifier(mac)} + scroll or pinch to zoom`;

/** The brief overlay when someone scrolls (or swipes) over the map without zooming. */
export const scrollHint = ({ phone = false, mac = false } = {}) =>
  phone
    ? "Use two fingers to zoom the map"
    : `Use ${modifier(mac)} + scroll to zoom the map`;

/** The view in words, for screen readers: "Zoomed in 4×, showing the upper left of the map". */
export function describeView(window, extent) {
  const k = zoomOf(window, extent);
  if (k < 1.01) return "Showing the whole map";
  const fx = ((window.x[0] + window.x[1]) / 2 - extent.x[0]) / span(extent.x);
  const fy = ((window.y[0] + window.y[1]) / 2 - extent.y[0]) / span(extent.y);
  const third = (f, low, mid, high) =>
    f < 1 / 3 ? low : f > 2 / 3 ? high : mid;
  const h = third(fx, "left", null, "right");
  const v = third(fy, "lower", null, "upper");
  const where =
    v && h
      ? `${v} ${h}`
      : (h ?? (v === "upper" ? "top" : v === "lower" ? "bottom" : "centre"));
  return `Zoomed in ${Math.round(k)}×, showing the ${where} of the map`;
}

/**
 * Whether this keydown ends Select region mode: Escape while it's on, unless something above it
 * (open paper details) or another handler takes the key first. The page then calls
 * preventDefault, so the same Esc doesn't also unpin a paper or drop a legend pick (DESIGN.md:
 * Esc closes the topmost layer only).
 */
export function endsSelectMode(event, { selectMode, detailOpen = false }) {
  return (
    event.key === "Escape" &&
    !event.defaultPrevented &&
    selectMode &&
    !detailOpen
  );
}
