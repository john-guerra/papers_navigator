// Zoom and pan for the Explore map (docs/superpowers/specs/2026-12-03-map-zoom-design.md).
// d3-zoom owns the transform (wheel with ⌘/Ctrl, trackpad pinch, two-finger touch, double-click);
// a plain mouse/pen drag pans through our own pointer handler, because Vega cancels the mouse
// events d3-zoom's drag needs. Each frame sets the zx0..zy1 params the spec binds to the scale
// domains (lib/mapZoom.js turns the transform into a data window).
import { select, zoom as d3zoom, zoomIdentity, zoomTransform } from "d3";
import {
  MAX_ZOOM,
  describeView,
  transformFor,
  windowFor,
  zoomFilter,
  zoomOf,
} from "../lib/mapZoom.js";

/** Movement (px) before a press becomes a pan; less is a click. */
export const PAN_THRESHOLD = 4;
/** How long a click waits to be sure it isn't the first half of a double-click (ms). */
export const DOUBLE_CLICK_MS = 250;
/** How far an arrow key moves the view: this share of what's in view (#236). */
export const KEY_PAN = 0.2;

/**
 * Attaches zoom to a BrushableScatterPlot. `surface` is Vega's `.marks` element; `padding` the
 * scales' pixel padding; `initial` the window to start at (null = the whole extent); `moving()`
 * is true while a projection animation runs (gestures are ignored then); `brush()` / `clearBrush()`
 * read and clear the region selection; `unpin()` unpins the pinned paper; `pointAt(clientX,
 * clientY, radius)` finds a point.
 * Fires `zoom` on `target` ({window, k, gesture: "move" | "end"}) after each applied frame.
 */
export function attachZoom(
  target,
  view,
  {
    surface,
    extent,
    padding = 10,
    initial = null,
    moving = () => false,
    brush = () => null,
    clearBrush = () => {},
    unpin = () => {},
    pointAt = () => null,
  },
) {
  let selectMode = false;
  // Inner plot (where the extent is drawn) in the surface's coordinates
  const [ox, oy] = view.origin();
  const o = { x: ox + padding, y: oy + padding };
  const size = {
    width: view.width() - 2 * padding,
    height: view.height() - 2 * padding,
  };
  const box = [
    [o.x, o.y],
    [o.x + size.width, o.y + size.height],
  ];
  // d3's transform is in surface pixels; ours (lib/mapZoom.js) in inner-plot pixels
  const toInner = (t) => ({
    k: t.k,
    x: t.x + (t.k - 1) * o.x,
    y: t.y + (t.k - 1) * o.y,
  });
  const fromInner = ({ k, x, y }) =>
    zoomIdentity.translate(x - (k - 1) * o.x, y - (k - 1) * o.y).scale(k);
  const windowOf = (t) => windowFor(toInner(t), extent, size);

  const node = surface;
  const selection = select(node);
  const behavior = d3zoom()
    .extent(box)
    .translateExtent(box)
    .scaleExtent([1, MAX_ZOOM])
    .filter((event) => !moving() && zoomFilter(event, { selectMode }));
  selection.call(behavior);
  // Our own initial transform, without events (the spec already starts at this window)
  node.__zoom = initial
    ? fromInner(transformFor(initial, extent, size))
    : zoomIdentity;
  // One finger scrolls the page (d3-zoom would take every touch)
  node.style.touchAction = "pan-y";
  node.style.cursor = "grab";
  // Keyboard (#236): the map takes focus (the blue :focus-visible ring); its name says what it
  // shows and which keys work, kept up to date as it zooms
  node.tabIndex = 0;
  // Its marks stay hidden from screen readers (#134: they'd walk every point); the surface
  // itself is the named, focusable map, an application (its keys are its own)
  for (const child of node.children) child.setAttribute("aria-hidden", "true");
  node.removeAttribute("aria-hidden");
  node.setAttribute("role", "application");
  node.setAttribute("aria-roledescription", "map");
  // Focus from a mouse or finger press isn't a request for the keys: arrows keep scrolling
  // the page then; only a map reached with Tab takes them
  let pressed = false;
  let keyboardFocus = false;
  // A press focuses (if it does) within its own task: forget it right after, or a press that
  // didn't focus the map would make a later Tab look like a click
  node.addEventListener(
    "pointerdown",
    () => {
      pressed = true;
      setTimeout(() => (pressed = false), 0);
    },
    true,
  );
  node.addEventListener("focus", () => {
    keyboardFocus = !pressed;
    pressed = false;
  });
  node.addEventListener("blur", () => {
    keyboardFocus = false;
    pressed = false;
  });
  const describe = (w) =>
    node.setAttribute(
      "aria-label",
      `Map of papers. ${describeView(w, extent)}. Arrow keys move it, + and − zoom, 0 shows the whole map.`,
    );
  // A drag that starts on a topic label pans; it never selects the label's text (#239)
  node.style.userSelect = "none";
  node.style.webkitUserSelect = "none";
  describe(windowOf(zoomTransform(node)));

  // Frames: the latest transform is applied once Vega is free; "end" wins over "move"
  let pending = null;
  let running = Promise.resolve();
  let busy = false;
  const apply = async () => {
    busy = true;
    while (pending) {
      const gesture = pending;
      pending = null;
      const t = zoomTransform(node);
      const w = windowOf(t);
      await view
        .signal("zx0", w.x[0])
        .signal("zx1", w.x[1])
        .signal("zy0", w.y[0])
        .signal("zy1", w.y[1])
        .runAsync();
      describe(w);
      target.dispatchEvent(
        new CustomEvent("zoom", { detail: { window: w, k: t.k, gesture } }),
      );
    }
    busy = false;
  };
  const schedule = (gesture) => {
    if (pending !== "end") pending = gesture;
    if (!busy) running = apply();
  };
  behavior.on("zoom", () => schedule("move")).on("end", () => schedule("end"));

  // Drag to pan (mouse, pen)
  let press = null;
  let panned = false;
  const onMove = (event) => {
    if (!press) return;
    const dx = event.clientX - press.last[0];
    const dy = event.clientY - press.last[1];
    if (!panned) {
      const far = Math.hypot(
        event.clientX - press.start[0],
        event.clientY - press.start[1],
      );
      if (far < PAN_THRESHOLD) return;
      panned = true;
      node.style.cursor = "grabbing";
      // A double-click zoom still animating would undo the pan with its later frames (#239)
      selection.interrupt();
    }
    press.last = [event.clientX, event.clientY];
    const t = zoomTransform(node);
    node.__zoom = behavior.constrain()(
      t.translate(dx / t.k, dy / t.k),
      box,
      box,
    );
    schedule("move");
  };
  const onUp = () => {
    window.removeEventListener("pointermove", onMove, true);
    window.removeEventListener("pointerup", onUp, true);
    window.removeEventListener("pointercancel", onUp, true);
    node.style.cursor = "grab";
    if (press && panned) {
      schedule("end");
      // The pan's own click follows at once (and is swallowed below); if the pointer was
      // released off the map, no click comes here, so forget the pan before the next one (#239)
      setTimeout(() => (panned = false), 0);
    }
    press = null;
  };
  node.addEventListener(
    "pointerdown",
    (event) => {
      // In select mode a plain press starts the region brush (BRUSH_EVENTS reads this mark)
      if (selectMode) event.selectRegion = true;
      if (
        event.pointerType === "touch" ||
        event.button !== 0 ||
        event.shiftKey ||
        selectMode ||
        moving()
      )
        return;
      press = {
        start: [event.clientX, event.clientY],
        last: [event.clientX, event.clientY],
      };
      panned = false;
      window.addEventListener("pointermove", onMove, true);
      window.addEventListener("pointerup", onUp, true);
      window.addEventListener("pointercancel", onUp, true);
    },
    true,
  );
  // After a pan, the click it ends with isn't a click. A plain click on empty map space (no
  // point near enough to pin) unpins and clears the region selection, once it's sure it wasn't
  // the first half of a double-click (which zooms instead); the neighbours' own unpin never sees
  // it. The brush no longer clears itself: Shift and select mode start it.
  let emptyClick = null;
  node.addEventListener(
    "click",
    (event) => {
      if (panned) {
        panned = false;
        event.stopPropagation();
        event.preventDefault();
        return;
      }
      if (event.shiftKey || selectMode) return;
      if (pointAt(event.clientX, event.clientY)) return;
      event.stopPropagation();
      clearTimeout(emptyClick);
      emptyClick =
        event.detail > 1
          ? null
          : setTimeout(() => {
              emptyClick = null;
              unpin();
              if (brush()) clearBrush();
            }, DOUBLE_CLICK_MS);
    },
    true,
  );
  node.addEventListener(
    "dblclick",
    () => {
      clearTimeout(emptyClick);
      emptyClick = null;
    },
    true,
  );
  // ⌘/Ctrl + wheel (and a trackpad pinch) is always the map's, even when it can't zoom further
  // (d3-zoom lets it through then, and the browser would zoom the whole page)
  node.addEventListener(
    "wheel",
    (event) => {
      if (event.ctrlKey || event.metaKey) event.preventDefault();
    },
    { passive: false },
  );

  // Safari's trackpad pinch arrives as GestureEvents, not ctrl + wheel: d3-zoom ignores them and
  // Safari would zoom the whole page (#243). Zoom the map by the gesture's scale (cumulative
  // from gesturestart) around the pointer. iOS fires them during a two-finger touch too, which
  // d3-zoom already zooms: then they're only kept from zooming the page.
  let fingers = 0;
  const onTouches = (event) => (fingers = event.touches?.length ?? 0);
  for (const type of ["touchstart", "touchend", "touchcancel"])
    // Capture: d3-zoom stops a two-finger touchstart from going any further
    node.addEventListener(type, onTouches, { passive: true, capture: true });
  let gestureK = 1;
  const onGesture = (event) => {
    event.preventDefault();
    // Each pinch starts from the zoom it finds, even one that begins mid-animation
    if (event.type === "gesturestart") {
      gestureK = zoomTransform(node).k;
      return;
    }
    if (fingers || moving()) return;
    if (event.type !== "gesturechange" || !(event.scale > 0)) return;
    const k = Math.min(MAX_ZOOM, Math.max(1, gestureK * event.scale));
    const r = node.getBoundingClientRect();
    selection.call(behavior.scaleTo, k, [
      event.clientX - r.left,
      event.clientY - r.top,
    ]);
  };
  for (const type of ["gesturestart", "gesturechange", "gestureend"])
    node.addEventListener(type, onGesture, { passive: false });

  node.addEventListener("keydown", (event) => {
    // ⌘/Ctrl/Alt combinations stay the browser's (page zoom, history)
    if (event.metaKey || event.ctrlKey || event.altKey || moving()) return;
    if (!keyboardFocus) return;
    const before = zoomTransform(node);
    const k = before.k;
    const step = {
      ArrowLeft: [1, 0],
      ArrowRight: [-1, 0],
      ArrowUp: [0, 1],
      ArrowDown: [0, -1],
    }[event.key];
    if (step)
      selection.call(
        behavior.translateBy,
        (step[0] * KEY_PAN * size.width) / k,
        (step[1] * KEY_PAN * size.height) / k,
      );
    else if (event.key === "+" || event.key === "=")
      selection.call(behavior.scaleBy, 2);
    else if (event.key === "-" || event.key === "_" || event.key === "−")
      selection.call(behavior.scaleBy, 0.5);
    else if (event.key === "0")
      selection.call(behavior.transform, zoomIdentity);
    else return;
    // Only a key that moved the map is the map's: at 1× (or at an edge) the arrows still
    // scroll the page
    const after = zoomTransform(node);
    if (after.k !== before.k || after.x !== before.x || after.y !== before.y)
      event.preventDefault();
  });

  const idle = () => running;
  const transformTo = (t) => {
    if (moving()) return idle();
    selection.call(behavior.transform, t);
    return idle();
  };
  return {
    window: () => windowOf(zoomTransform(node)),
    extent: () => extent,
    k: () => zoomTransform(node).k,
    zoomBy(factor) {
      if (moving()) return idle();
      selection.call(behavior.scaleBy, factor);
      return idle();
    },
    reset: () => transformTo(zoomIdentity),
    set: (w) => transformTo(fromInner(transformFor(w, extent, size))),
    /** The window to keep when the map is rebuilt: null at 1×. */
    kept() {
      const w = windowOf(zoomTransform(node));
      return zoomOf(w, extent) > 1.001 ? w : null;
    },
    setSelectMode(on) {
      selectMode = Boolean(on);
      node.style.touchAction = selectMode ? "none" : "pan-y";
      node.style.cursor = selectMode ? "crosshair" : "grab";
      view.signal("selectMode", selectMode).runAsync();
    },
    idle,
  };
}
