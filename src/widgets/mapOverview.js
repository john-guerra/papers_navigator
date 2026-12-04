// The map overview (docs/superpowers/specs/2026-12-03-map-zoom-design.md): the whole map as tiny
// dots on a canvas with a rectangle for the part in view. A reactive widget
// (https://reactivewidgets.org): `.value` is the window {x: [lo, hi], y: [lo, hi]} in data units;
// it emits `input` when someone clicks (the view centres there) or drags the rectangle, never
// when `.value` is set from outside. Drawn on a canvas so it stays cheap during a gesture: the
// dots once per `update`, only the rectangle per frame.
import { describeView, keepWindow, zoomOf } from "../lib/mapZoom.js";
import { token } from "../lib/similarityScheme.js";

const span = ([lo, hi]) => hi - lo;
/** Data → overview pixels (the whole extent fills the canvas; y grows upward in data). */
const pixels = (extent, width, height) => ({
  px: (v) => ((v - extent.x[0]) / span(extent.x)) * width,
  py: (v) => ((extent.y[1] - v) / span(extent.y)) * height,
});

/** Every point as a 2 px square: its colour (`color(d)`) or `dim`. */
export function drawDots(
  ctx,
  points,
  {
    x = "x",
    y = "y",
    color = () => null,
    extent,
    width,
    height,
    dim = "#c9c2b8",
  },
) {
  const { px, py } = pixels(extent, width, height);
  for (const d of points) {
    if (!Number.isFinite(d[x]) || !Number.isFinite(d[y])) continue;
    ctx.fillStyle = color(d) ?? dim;
    ctx.fillRect(px(d[x]) - 1, py(d[y]) - 1, 2, 2);
  }
}

/** The window: the rest of the map shaded, the window outlined. */
export function drawWindow(
  ctx,
  window,
  { extent, width, height, shade = "#fcf9f3", stroke = "#1f5fbf" },
) {
  const { px, py } = pixels(extent, width, height);
  const x0 = px(window.x[0]);
  const x1 = px(window.x[1]);
  const y0 = py(window.y[1]);
  const y1 = py(window.y[0]);
  // The page's background at 40% over the dots outside the window (follows the theme)
  ctx.fillStyle = shade;
  ctx.globalAlpha = 0.4;
  ctx.fillRect(0, 0, width, y0);
  ctx.fillRect(0, y1, width, height - y1);
  ctx.fillRect(0, y0, x0, y1 - y0);
  ctx.fillRect(x1, y0, width - x1, y1 - y0);
  ctx.globalAlpha = 1;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x0, y0, x1 - x0, y1 - y0);
}

/**
 * The overview of `points` ({x, y, …}), `width` × `height` px over `extent`. `color(d)` gives a
 * point's colour (null = dim). `.update(points, {color, extent})` redraws the dots (and resets
 * the value to the whole extent when the extent changes).
 */
export function MapOverview(
  points,
  { x = "x", y = "y", color = () => null, extent, width, height },
) {
  const el = document.createElement("div");
  el.className = "map-overview";
  el.setAttribute("role", "img");
  const canvas = document.createElement("canvas");
  const ratio = globalThis.devicePixelRatio || 1;
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  Object.assign(canvas.style, {
    width: `${width}px`,
    height: `${height}px`,
    display: "block",
  });
  el.append(canvas);
  const ctx = canvas.getContext?.("2d") ?? null;
  // The dots, drawn once per update into their own canvas and copied under each rectangle
  const dots = document.createElement("canvas");
  dots.width = canvas.width;
  dots.height = canvas.height;
  const dotsCtx = dots.getContext?.("2d") ?? null;

  let state = { points, color, extent };
  let value = extent;

  const drawDotsLayer = () => {
    if (!dotsCtx) return;
    dotsCtx.setTransform(ratio, 0, 0, ratio, 0, 0);
    dotsCtx.clearRect(0, 0, width, height);
    drawDots(dotsCtx, state.points, {
      x,
      y,
      color: state.color,
      extent: state.extent,
      width,
      height,
      dim: token("color-viz-dim", "#c9c2b8"),
    });
  };
  const draw = () => {
    const whole = zoomOf(value, state.extent) <= 1.001;
    el.classList.toggle("is-whole", whole);
    // Zoomed in, a finger on it drags the rectangle (#237); at 1× there's nothing to move, so
    // it lets the page scroll
    canvas.style.touchAction = whole ? "" : "none";
    el.setAttribute(
      "aria-label",
      `Overview: ${describeView(value, state.extent)}`,
    );
    if (!ctx) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(dots, 0, 0);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    drawWindow(ctx, value, {
      extent: state.extent,
      width,
      height,
      shade: token("color-background", "#fcf9f3"),
      stroke: token("color-primary", "#1f5fbf"),
    });
  };

  const emit = (next) => {
    value = next;
    draw();
    el.dispatchEvent(new Event("input", { bubbles: true }));
  };
  // Overview pixels → data, from an event
  const toData = (event) => {
    const r = canvas.getBoundingClientRect();
    const ox = event.clientX - r.left;
    const oy = event.clientY - r.top;
    const e = state.extent;
    return [
      e.x[0] + (ox / width) * span(e.x),
      e.y[1] - (oy / height) * span(e.y),
    ];
  };
  const centredAt = ([cx, cy]) => {
    const hw = span(value.x) / 2;
    const hh = span(value.y) / 2;
    return (
      keepWindow(
        { x: [cx - hw, cx + hw], y: [cy - hh, cy + hh] },
        state.extent,
      ) ?? state.extent
    );
  };

  // Drag the rectangle; a click elsewhere centres the view there
  let drag = null;
  let dragged = false;
  canvas.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || zoomOf(value, state.extent) <= 1.001) return;
    const [dx, dy] = toData(event);
    const inside =
      dx >= value.x[0] &&
      dx <= value.x[1] &&
      dy >= value.y[0] &&
      dy <= value.y[1];
    if (!inside) return;
    drag = { last: [dx, dy] };
    dragged = false;
    canvas.setPointerCapture?.(event.pointerId);
    event.preventDefault();
  });
  canvas.addEventListener("pointermove", (event) => {
    if (!drag) return;
    const [dx, dy] = toData(event);
    const mx = dx - drag.last[0];
    const my = dy - drag.last[1];
    drag.last = [dx, dy];
    dragged = true;
    emit(
      keepWindow(
        {
          x: [value.x[0] + mx, value.x[1] + mx],
          y: [value.y[0] + my, value.y[1] + my],
        },
        state.extent,
      ) ?? state.extent,
    );
  });
  const endDrag = () => (drag = null);
  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);
  canvas.addEventListener("click", (event) => {
    if (dragged) {
      dragged = false;
      return;
    }
    // At 1× the window is the whole map: nothing to move
    if (zoomOf(value, state.extent) <= 1.001) return;
    emit(centredAt(toData(event)));
  });

  Object.defineProperty(el, "value", {
    get: () => value,
    set: (next) => {
      // Mid-drag the map's zoom events lag a move behind: they'd pull the rectangle back (#237)
      if (drag) return;
      value = next ?? state.extent;
      draw();
    },
  });
  el.update = (nextPoints, { color: c = state.color, extent: e } = {}) => {
    const changed =
      e &&
      (e.x[0] !== state.extent.x[0] ||
        e.x[1] !== state.extent.x[1] ||
        e.y[0] !== state.extent.y[0] ||
        e.y[1] !== state.extent.y[1]);
    state = { points: nextPoints, color: c, extent: e ?? state.extent };
    if (changed) value = state.extent;
    drawDotsLayer();
    draw();
  };
  drawDotsLayer();
  draw();
  return el;
}
