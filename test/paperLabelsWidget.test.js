// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { BrushableScatterPlot } from "../src/widgets/brushableScatterPlot.js";
import { legendBoxes } from "../src/widgets/paperLabels.js";

// Unlabelled frame points (they take room but get no label), four roomy labelled points, and a
// crowd of nine in a 1-unit square whose middle one has a tiny Voronoi cell
const frame = [
  [0, 0],
  [100, 0],
  [0, 100],
  [100, 100],
].map(([x, y], i) => ({ id: `f${i}`, x, y, score: 0 }));
const crowd = [-0.5, 0, 0.5].flatMap((dx) =>
  [-0.5, 0, 0.5].map((dy) => ({
    id: `m${dx}:${dy}`,
    x: 50 + dx,
    y: 50 + dy,
    shortLabel: dx === 0 && dy === 0 ? "Centre" : "Crowd",
    score: 0.1,
  })),
);
const data = [
  ...frame,
  { id: "a", x: 20, y: 20, shortLabel: "Alpha", score: 0.9, kind: "A" },
  { id: "b", x: 80, y: 20, shortLabel: "Beta", score: 0.2 },
  { id: "c", x: 20, y: 80, shortLabel: "Gamma", score: 0.8 },
  { id: "d", x: 80, y: 80, shortLabel: "Delta", score: 0.3 },
  ...crowd,
];
const roomy = ["Alpha", "Beta", "Delta", "Gamma"];

const make = async (options = {}) => {
  const widget = await BrushableScatterPlot(data, {
    renderer: "svg",
    width: 400,
    height: 400,
    paperLabels: { enabled: true },
    ...options,
  });
  document.body.append(widget);
  return widget;
};
const drawn = (widget) =>
  [...widget.querySelectorAll("svg.paper-labels g.labels > text")]
    .filter((t) => t.getAttribute("display") !== "none")
    .map((t) => t.textContent)
    .sort();

afterEach(() => document.body.replaceChildren());

describe("paper labels overlay (#99)", () => {
  it("draws shortLabels where there is room, in an overlay that never takes the pointer", async () => {
    const widget = await make();
    widget.paperLabels.render();
    const svg = widget.querySelector("svg.paper-labels");
    expect(svg.style.pointerEvents).toBe("none");
    expect(svg.getAttribute("aria-hidden")).toBe("true");
    // Same parent as Vega's surface, so it scrolls and sizes with it
    expect(svg.parentElement).toBe(
      widget.querySelector(".marks").parentElement,
    );
    for (const name of roomy) expect(drawn(widget)).toContain(name);
    // No room in the middle of the crowd, and unlabelled points get nothing
    expect(drawn(widget)).not.toContain("Centre");
    expect(drawn(widget)).not.toContain("");
    expect(widget.paperLabels.shown()).toEqual(
      expect.arrayContaining(["a", "b", "c", "d"]),
    );
  });

  it("places labels near the points' pixels (view scales + origin, like pointAt), with a leader line", async () => {
    const widget = await make();
    widget.paperLabels.render();
    const view = widget.view;
    const [ox, oy] = view.origin();
    const [px, py] = [ox + view.scale("x")(20), oy + view.scale("y")(20)];
    const texts = [
      ...widget.querySelectorAll("svg.paper-labels g.labels > text"),
    ];
    const i = texts.findIndex((t) => t.textContent === "Alpha");
    const [lx, ly] = texts[i]
      .getAttribute("transform")
      .match(/translate\(([^,]+), ([^)]+)\)/)
      .slice(1)
      .map(Number);
    // Toward its cell's center, at most 30 px away
    expect(Math.hypot(lx - px, ly - py)).toBeLessThanOrEqual(30.001);
    expect(Math.hypot(lx - px, ly - py)).toBeGreaterThan(10);
    // The leader line runs from the label to 3 px short of the point
    const line = widget.querySelectorAll("svg.paper-labels g#anchors > path")[
      i
    ];
    expect(line.getAttribute("display")).toBeNull();
    const [, x0, y0, x1, y1] = line
      .getAttribute("d")
      .match(/M([^,]+),([^L]+)L([^,]+),(.+)/)
      .map(Number);
    expect([x0, y0]).toEqual([lx, ly]);
    expect(Math.hypot(x1 - px, y1 - py)).toBeCloseTo(3);
    const group = widget.querySelector("svg.paper-labels g#anchors");
    expect(group.getAttribute("stroke-width")).toBe("0.75");
    expect(group.getAttribute("pointer-events")).toBe("none");
  });

  it("redraws from scratch: no attributes left over from the previous layout", async () => {
    const widget = await make();
    widget.paperLabels.render();
    const first = widget.querySelector("svg.paper-labels").innerHTML;
    await widget.view.signal("levelCut", 0.5).runAsync();
    widget.paperLabels.render();
    await widget.view.signal("levelCut", null).runAsync();
    widget.paperLabels.render();
    expect(widget.querySelector("svg.paper-labels").innerHTML).toBe(first);
  });

  it("always places the pinned paper's label, nudged if its spot is taken", async () => {
    const widget = await make({
      labels: [{ text: "Crowd", x: 50, y: 50 }],
    });
    Object.defineProperty(widget, "neighbours", {
      value: { pinned: "m0:0", neighbours: [] },
      configurable: true,
    });
    widget.paperLabels.render();
    expect(drawn(widget)).toContain("Centre");
  });

  it("labels every paper with room, with no cap", async () => {
    // 20 × 10 papers 40 × 60 px apart on 800 × 600: every Voronoi cell ≈ 2,400 px² (> 1,200)
    const grid = Array.from({ length: 200 }, (_, i) => ({
      id: `g${i}`,
      x: i % 20,
      y: Math.floor(i / 20),
      shortLabel: "Ab",
      score: 0,
    }));
    const widget = await BrushableScatterPlot(grid, {
      renderer: "svg",
      width: 800,
      height: 600,
      paperLabels: { enabled: true },
    });
    document.body.append(widget);
    widget.paperLabels.render();
    // The old cap was floor(800 · 600 / 14,000) = 34
    expect(widget.paperLabels.shown().length).toBeGreaterThan(34);
  });

  it("a pinned paper's neighbour percentages block labels", async () => {
    const widget = await make();
    widget.paperLabels.render();
    const before = widget.paperLabels.stats().obstacles;
    Object.defineProperty(widget, "neighbours", {
      value: {
        pinned: "a",
        neighbours: ["b", "c", "d"].map((id) => ({ id, similarity: 0.5 })),
      },
      configurable: true,
    });
    widget.paperLabels.render();
    expect(widget.paperLabels.stats().obstacles).toBe(before + 3);
  });

  it("labels move with the map between re-placements", async () => {
    const widget = await make({ zoom: true });
    widget.paperLabels.render();
    const shown = widget.paperLabels.shown();
    const alpha = [
      ...widget.querySelectorAll("svg.paper-labels g.labels > text"),
    ].find((t) => t.textContent === "Alpha");
    const at = () =>
      alpha
        .getAttribute("transform")
        .match(/translate\(([-\d.]+),\s*([-\d.]+)\)/)
        .slice(1)
        .map(Number);
    const sx = widget.view.scale("x");
    const sy = widget.view.scale("y");
    const before = [sx(20), sy(20)];
    const [lx, ly] = at();
    // Pan the domains directly (no re-placement), then move the labels along
    await widget.view
      .signal("zx0", 10)
      .signal("zx1", 110)
      .signal("zy0", -10)
      .signal("zy1", 90)
      .runAsync();
    widget.paperLabels.translate();
    const sx2 = widget.view.scale("x");
    const sy2 = widget.view.scale("y");
    const [nx, ny] = at();
    expect(nx - lx).toBeCloseTo(sx2(20) - before[0]);
    expect(ny - ly).toBeCloseTo(sy2(20) - before[1]);
    expect(widget.paperLabels.shown()).toEqual(shown);
  });

  it("zooming in shows more paper labels", async () => {
    // 24 × 25 papers about 16 × 11 px apart: cells of ~180 px², too small at 1×
    const dense = Array.from({ length: 600 }, (_, i) => ({
      id: `d${i}`,
      x: i % 24,
      y: Math.floor(i / 24),
      shortLabel: "Ab",
      score: 0,
    }));
    const widget = await BrushableScatterPlot(dense, {
      renderer: "svg",
      width: 400,
      height: 300,
      zoom: true,
      paperLabels: { enabled: true },
    });
    document.body.append(widget);
    widget.paperLabels.render();
    const whole = widget.paperLabels.shown().length;
    await widget.zoom.zoomBy(4);
    expect(widget.paperLabels.shown().length).toBeGreaterThan(whole);
  });

  it("zoomed in, never labels a paper outside the plot (#238)", async () => {
    // A few papers far apart, and one just left of the window: lots of room for its label
    const sparse = [
      { id: "in1", x: 5, y: 5 },
      { id: "in2", x: 9.5, y: 5 },
      { id: "in3", x: 5, y: 8 },
      { id: "in4", x: 9.5, y: 8 },
      { id: "out", x: 4.2, y: 6.5 },
      { id: "far1", x: 0, y: 0 },
      { id: "far2", x: 20, y: 20 },
    ].map((d) => ({ ...d, shortLabel: d.id, score: 0 }));
    const widget = await BrushableScatterPlot(sparse, {
      renderer: "svg",
      width: 400,
      height: 300,
      zoom: true,
      paperLabels: { enabled: true },
    });
    document.body.append(widget);
    await widget.zoom.set({ x: [4.5, 10], y: [4.5, 8.5] });
    widget.paperLabels.render();
    const shown = widget.paperLabels.shown();
    expect(shown).toContain("in1");
    expect(shown).not.toContain("out");
  });

  it("keeps leader lines out of the topic labels (mask)", async () => {
    const widget = await make({
      labels: [{ text: "A topic", x: 50, y: 20 }],
    });
    widget.paperLabels.render();
    const group = widget.querySelector("svg.paper-labels g#anchors");
    const id = group.getAttribute("mask").match(/url\(#(.+)\)/)[1];
    const mask = widget.querySelector(`svg.paper-labels mask#${id}`);
    expect(mask.querySelectorAll("rect[fill=black]").length).toBe(1);
  });

  it("always shows emphasized papers, even in a crowded spot", async () => {
    const widget = await make({
      paperLabels: { enabled: true, emphasis: ["m0:0"] },
    });
    widget.paperLabels.render();
    expect(drawn(widget)).toContain("Centre");
  });

  it("labels only papers drawn in color: above the relevance cut", async () => {
    const widget = await make();
    await widget.view.signal("levelCut", 0.5).runAsync();
    widget.paperLabels.render();
    expect(drawn(widget)).toEqual(["Alpha", "Gamma"]);
  });

  it("turns off and on without redrawing the map", async () => {
    const widget = await make();
    widget.paperLabels.render();
    widget.paperLabels.update({ enabled: false });
    expect(drawn(widget)).toEqual([]);
    widget.paperLabels.update({ enabled: true });
    widget.paperLabels.render();
    for (const name of roomy) expect(drawn(widget)).toContain(name);
  });

  it("never draws over a topic label", async () => {
    const widget = await make({
      labels: [{ text: "A very long topic label", x: 20, y: 20 }],
    });
    widget.paperLabels.render();
    expect(drawn(widget)).not.toContain("Alpha");
    expect(drawn(widget)).toContain("Delta");
  });

  it("stays hidden mid-motion", async () => {
    const before = await make();
    const after = await BrushableScatterPlot(
      data.map((d) => ({ ...d, x: 100 - d.x })),
      {
        renderer: "svg",
        width: 400,
        height: 400,
        paperLabels: { enabled: true },
        from: before,
        animate: { duration: 10000 },
      },
    );
    document.body.append(after);
    after.paperLabels.render();
    expect(drawn(after)).toEqual([]);
    after.stop();
  });

  it("no overlay without the option", async () => {
    const widget = await make({ paperLabels: null });
    expect(widget.paperLabels).toBeUndefined();
    expect(widget.querySelector("svg.paper-labels")).toBeNull();
  });
});

describe("legendBoxes", () => {
  it("finds the legend in the scenegraph, in canvas pixels (top-right corner)", async () => {
    const widget = await make({ color: "kind", paperLabels: null });
    const boxes = legendBoxes(widget.view);
    expect(boxes.length).toBe(1);
    const [x0, y0, x1, y1] = boxes[0];
    expect(x1).toBeGreaterThan(x0);
    expect(y1).toBeGreaterThan(y0);
    expect(x0).toBeGreaterThan(200);
    expect(y0).toBeLessThan(100);
  });

  it("none without a legend", async () => {
    const widget = await make({ paperLabels: null });
    expect(legendBoxes(widget.view)).toEqual([]);
  });
});
