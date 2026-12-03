// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { relatedPapers } from "../src/lib/search.js";
import { renderPaperDetail } from "../src/components/paperDetail.js";

const DIMS = 3;
// unit vectors: a ~ b, c orthogonal
const vectors = [
  [1, 0, 0],
  [0.9, 0.436, 0],
  [0, 0, 1],
  [0.6, 0.8, 0],
];
const matrix = new Float32Array(vectors.flat());
const papers = ["a", "b", "c", "d"].map((id) => ({
  id,
  shortId: id,
  title: `Paper ${id}`,
}));

describe("relatedPapers", () => {
  it("ranks the other papers by cosine similarity, excluding the paper itself", () => {
    const related = relatedPapers("a", matrix, papers, { k: 2, dims: DIMS });
    expect(related.map((p) => p.id)).toEqual(["b", "d"]);
    expect(related[0].score).toBeCloseTo(0.9);
  });
  it("returns [] for an unknown paper", () => {
    expect(relatedPapers("zz", matrix, papers, { dims: DIMS })).toEqual([]);
  });
});

describe("renderPaperDetail", () => {
  const paper = {
    id: "a",
    title: "Paper a",
    abstract: "About <b>things</b>",
    authors: [{ name: "Ann", affiliation: "MIT" }],
    typeLabel: "Full VIS Paper",
    sessionName: "S1",
    room: "Room 1",
    start: "2026-11-10T15:00:00Z",
    url: "https://example.org/a",
    links: [{ label: "Preprint PDF", url: "https://example.org/a.pdf" }],
  };
  const setup = (overrides = {}) => {
    const handlers = {
      onToggle: vi.fn(),
      onOpen: vi.fn(),
      onClose: vi.fn(),
      inMyPapers: () => false,
    };
    const el = renderPaperDetail(paper, {
      tz: "US/Eastern",
      related: [{ ...papers[1], score: 0.9, room: "Room 2" }],
      ...handlers,
      ...overrides,
    });
    document.body.append(el);
    return { el, ...handlers };
  };
  it("shows the short label (#99) as a subtitle, and nothing without one", () => {
    const labelled = renderPaperDetail(
      { ...paper, shortLabel: "DR Explainability" },
      { tz: "US/Eastern", inMyPapers: () => false },
    );
    expect(labelled.querySelector(".paper-detail-label").textContent).toBe(
      "DR Explainability",
    );
    const { el } = setup();
    expect(el.querySelector(".paper-detail-label")).toBeNull();
  });
  it("shows the paper's details, escaped, with its links", () => {
    const { el } = setup();
    const text = el.textContent.replace(/\s+/g, " ");
    expect(text).toContain("Paper a");
    expect(text).toContain("Ann (MIT)");
    expect(text).toContain("Room 1");
    expect(text).toContain("Tue Nov 10 10:00 ET");
    expect(el.querySelector(".paper-detail-abstract").innerHTML).not.toContain(
      "<b>",
    );
    expect(
      el.querySelector('a[href="https://example.org/a.pdf"]'),
    ).not.toBeNull();
    // author names link to their researcher profiles (#78)
    expect(
      el.querySelector(".paper-detail-authors a").getAttribute("href"),
    ).toBe("./authors.html?name=Ann");
    el.remove();
  });
  it("lists related papers that open their own details, and toggles My Papers", () => {
    const { el, onOpen, onToggle, onClose } = setup();
    expect(el.textContent).toContain("Related papers");
    el.querySelector(".related-paper .related-open").click();
    expect(onOpen).toHaveBeenCalledWith("b");
    el.querySelector(".paper-detail-header .follow-toggle").click();
    expect(onToggle).toHaveBeenCalledWith(paper);
    el.querySelector(".paper-detail-close").click();
    expect(onClose).toHaveBeenCalled();
    el.remove();
  });
});

describe("renderPaperDetail update (#66 review)", () => {
  it("updates its toggles in place, so the panel keeps its scroll and node", () => {
    const mine = new Set();
    const el = renderPaperDetail(
      { id: "a", title: "A" },
      {
        tz: "US/Eastern",
        related: [{ id: "b", title: "B", score: 0.5 }],
        inMyPapers: (id) => mine.has(id),
        onToggle() {},
        onOpen() {},
        onClose() {},
      },
    );
    const toggles = () =>
      [...el.querySelectorAll(".follow-toggle")].map((b) =>
        b.getAttribute("aria-pressed"),
      );
    expect(toggles()).toEqual(["false", "false"]);
    mine.add("b");
    el.update();
    expect(toggles()).toEqual(["false", "true"]);
    expect(el.querySelectorAll(".follow-toggle")[1].textContent).toContain(
      "In My Papers",
    );
  });
});

describe("renderPaperDetail with related papers still loading (#70)", () => {
  const options = (related) => ({
    tz: "US/Eastern",
    related,
    inMyPapers: () => false,
    onToggle() {},
    onOpen() {},
    onClose() {},
  });
  it("shows a loading note, then the related papers when they arrive", async () => {
    let resolve;
    const el = renderPaperDetail(
      { id: "a", title: "A" },
      options(new Promise((r) => (resolve = r))),
    );
    expect(el.querySelector(".related-section").textContent).toContain(
      "Loading related papers",
    );
    resolve([{ id: "b", title: "B", score: 0.5 }]);
    await new Promise((r) => setTimeout(r));
    expect(el.querySelectorAll(".related-paper")).toHaveLength(1);
    expect(el.textContent).not.toContain("Loading");
  });
  it("says related papers are unavailable when the embeddings can't load (offline)", async () => {
    const el = renderPaperDetail(
      { id: "a", title: "A" },
      options(Promise.reject(new Error("offline"))),
    );
    await new Promise((r) => setTimeout(r));
    expect(el.querySelector(".related-section").textContent).toContain(
      "unavailable",
    );
  });
});

describe("paper details: topic and keywords (#154)", () => {
  it("shows the topic and keywords, each linking to Explore filtered by it", () => {
    const el = renderPaperDetail(
      {
        id: "a",
        title: "Paper a",
        authors: [],
        clusterLabel: "maps, geo",
        keywords: ["Color", "Maps"],
      },
      { inMyPapers: () => false, onToggle: () => {} },
    );
    const links = [...el.querySelectorAll(".paper-detail-topics a.chip")];
    expect(links.map((a) => a.textContent.trim())).toEqual([
      "maps, geo",
      "Color",
      "Maps",
    ]);
    expect(links[0].getAttribute("href")).toBe("./#q=&type=&topic=maps%2C+geo");
    const label = el.querySelector(".paper-detail-topics-label");
    expect(label.textContent).toBe("Inferred topic"); // #156
    expect(label.title).toMatch(/inferred from the abstracts/i);
    expect(links[1].getAttribute("href")).toBe("./#q=&type=&kw=Color");
  });

  it("shows how well the paper fits its topic and the other topics it is close to", () => {
    const el = renderPaperDetail(
      {
        id: "a",
        title: "Paper a",
        authors: [],
        clusterLabel: "Dementia care",
        topicSource: "map",
        topicFit: [
          { id: 3, label: "Dementia care", fit: 86 },
          { id: 5, label: "Older adults", fit: 41 },
          { id: 1, label: "Caregiving", fit: 27 },
        ],
      },
      { inMyPapers: () => false, onToggle: () => {} },
    );
    const line = el.querySelector(".paper-detail-topics");
    const chips = [...line.querySelectorAll("a.chip")].map((a) =>
      a.textContent.trim(),
    );
    expect(chips).toEqual(["Dementia care", "Older adults", "Caregiving"]);
    const fits = [...line.querySelectorAll(".paper-detail-topic-fit")].map(
      (s) => s.textContent,
    );
    expect(fits).toEqual(["86%", "41%", "27%"]);
    expect(line.textContent).toMatch(/Also close to/);
    expect(line.querySelector(".paper-detail-topic-fit").title).toMatch(
      /most typical papers/,
    );
    expect(line.querySelector(".paper-detail-topics-label").textContent).toBe(
      "Inferred topic",
    );
  });

  it("says when the topic is only the closest one (the paper is in no group on the map)", () => {
    const el = renderPaperDetail(
      {
        id: "a",
        title: "Paper a",
        authors: [],
        clusterLabel: "Haptics",
        topicSource: "nearest",
        topicFit: [{ id: 2, label: "Haptics", fit: 38 }],
      },
      { inMyPapers: () => false, onToggle: () => {} },
    );
    const label = el.querySelector(".paper-detail-topics-label");
    expect(label.textContent).toBe("Closest topic");
    expect(label.title).toMatch(/no topic group on the map/i);
    expect(el.textContent).not.toMatch(/Also close to/);
  });

  it("has no topics line without a topic or keywords", () => {
    const el = renderPaperDetail(
      { id: "a", title: "Paper a", authors: [] },
      { inMyPapers: () => false, onToggle: () => {} },
    );
    expect(el.querySelector(".paper-detail-topics")).toBeNull();
  });
});

describe("paper details: many keywords (#155 review)", () => {
  it("shows 10 keywords, then Show all", () => {
    const keywords = Array.from({ length: 45 }, (_, i) => `K${i}`);
    const el = renderPaperDetail(
      { id: "a", title: "Paper a", authors: [], keywords },
      { inMyPapers: () => false, onToggle: () => {} },
    );
    document.body.append(el);
    const line = el.querySelector(".paper-detail-topics");
    expect(line.querySelectorAll("a.chip")).toHaveLength(10);
    const more = line.querySelector(".paper-detail-topics-more");
    expect(more.textContent.trim()).toBe("Show all 45");
    more.click();
    expect(line.querySelectorAll("a.chip")).toHaveLength(45);
    expect(line.querySelector(".paper-detail-topics-more")).toBeNull();
    expect(document.activeElement).toBe(line.querySelectorAll("a.chip")[10]);
    el.remove();
  });
});

describe("renderPaperDetail awards and type (#199)", () => {
  it("shows the type pill and the award icon with the program's full name", () => {
    const el = renderPaperDetail(
      {
        id: "z",
        title: "Z",
        authors: [],
        typeShort: "Full",
        typeColor: "full",
        award: "mini-challenge 2: award for x",
        awardTier: "other",
      },
      { tz: "US/Eastern", inMyPapers: () => false },
    );
    expect(
      el.querySelector(".paper-detail-marks .type-pill").textContent,
    ).toContain("Full");
    expect(el.querySelector(".paper-detail-award").textContent).toBe(
      "🎖️ Mini-challenge 2: award for x",
    );
  });
});
