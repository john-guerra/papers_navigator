// Per-page social cards (scripts/ogPages.js): sample data only, and nothing unescaped in the card
import { describe, expect, it } from "vitest";
import {
  PAGES,
  addedOnDate,
  liveCardTime,
  pageCardHtml,
  parsePagesArgs,
  samplePapers,
} from "../scripts/ogPages.js";

describe("ogPages", () => {
  it("has a card for every page but Explore", () => {
    expect(Object.keys(PAGES).sort()).toEqual([
      "/about",
      "/authors",
      "/live",
      "/my-papers",
    ]);
  });
  it("samples one timed paper per session on the given day, at most 8", () => {
    const papers = [
      { id: "a", type: "full", sessionId: "s1", start: "2026-11-10T15:00:00Z" },
      { id: "b", type: "full", sessionId: "s1", start: "2026-11-10T15:15:00Z" },
      {
        id: "c",
        type: "poster",
        sessionId: "s2",
        start: "2026-11-10T15:00:00Z",
      },
      {
        id: "d",
        type: "short",
        sessionId: "s3",
        start: "2026-11-11T15:00:00Z",
      },
      { id: "e", type: "tvcg", sessionId: "s4" },
      {
        id: "f",
        type: "short",
        sessionId: "s5",
        start: "2026-11-10T18:00:00Z",
      },
    ];
    expect(
      samplePapers(papers, "2026-11-10", "US/Eastern", [
        "full",
        "short",
        "tvcg",
      ]),
    ).toEqual(["a", "f"]);
  });
  it("escapes the text it puts in the card", () => {
    const html = pageCardHtml({
      name: "A <b>",
      place: "B",
      url: "https://x.org/a?b=<c>",
      heading: "My<br>Papers",
      pitch: "<script>x</script>",
      screenshot: "file:///tmp/a.png",
      phone: true,
      fontsCss: "file:///f.css",
    });
    expect(html).not.toContain("<script>x");
    expect(html).toContain("A &lt;b&gt;");
    expect(html).toContain('class="phone"');
  });
});

const P = (id, type, sessionStart, start = sessionStart) => ({
  id,
  type,
  sessionId: id,
  sessionStart,
  start,
});

describe("page cards' sample (CHI 2026)", () => {
  it("times the Live card 40 minutes into the day's first session of the main types", () => {
    const papers = [
      P("a", "poster", "2026-04-15T06:00:00+00:00"),
      P("b", "paper", "2026-04-15T07:00:00+00:00"),
      P("c", "paper", "2026-04-14T07:00:00+00:00"),
    ];
    expect(
      liveCardTime(papers, "2026-04-15", "Europe/Madrid", [
        "paper",
      ]).toISOString(),
    ).toBe("2026-04-15T07:40:00.000Z");
    expect(() =>
      liveCardTime(papers, "2026-04-16", "Europe/Madrid", ["paper"]),
    ).toThrow(/2026-04-16/);
  });

  it("samples one paper per session of the configured types", () => {
    const papers = [
      P("a", "poster", "2026-04-15T06:00:00+00:00"),
      P("b", "paper", "2026-04-15T07:00:00+00:00"),
    ];
    expect(
      samplePapers(papers, "2026-04-15", "Europe/Madrid", ["paper"]),
    ).toEqual(["b"]);
  });

  it("dates the sample schedule the day before the conference", () => {
    expect(addedOnDate(["2026-04-13", "2026-04-14"])).toBe(
      "2026-04-12T12:00:00.000Z",
    );
  });

  it("takes the site and the pages from the command line", () => {
    expect(
      parsePagesArgs(["--site", "http://localhost:8080/", "live", "about"]),
    ).toEqual({ site: "http://localhost:8080/", pages: ["live", "about"] });
    expect(parsePagesArgs([])).toEqual({ pages: [] });
  });
});
