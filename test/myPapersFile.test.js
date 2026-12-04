import { describe, expect, it } from "vitest";
import {
  exportMyPapers,
  exportNote,
  parseMyPapersFile,
} from "../src/lib/myPapersFile.js";

const followed = [
  { id: "a", reason: "r", addedOn: "2026-10-30T00:00:00.000Z" },
];
const rules = [
  {
    id: "author:ann",
    type: "author",
    value: "Ann",
    addedOn: "2026-10-30T00:00:00.000Z",
  },
];

describe("My Papers file", () => {
  it("exports hand-added papers, rules and exceptions together", () => {
    const parsed = JSON.parse(
      exportMyPapers({ followed, rules, exceptions: ["x"] }),
    );
    expect(parsed).toEqual({
      version: 2,
      followed,
      rules,
      exceptions: ["x"],
      notes: {},
      ratings: {},
      disliked: {},
      attended: {},
    });
  });
  it("reads the new format and the old plain list", () => {
    expect(
      parseMyPapersFile(exportMyPapers({ followed, rules, exceptions: [] })),
    ).toEqual({
      followed,
      rules,
      exceptions: [],
      notes: {},
      ratings: {},
      disliked: {},
      attended: {},
    });
    expect(parseMyPapersFile(JSON.stringify(followed))).toEqual({
      followed,
      rules: [],
      exceptions: [],
      notes: {},
      ratings: {},
      disliked: {},
      attended: {},
    });
  });
  it("rejects files that are not My Papers", () => {
    expect(() => parseMyPapersFile("{}")).toThrow();
    expect(() => parseMyPapersFile("not json")).toThrow();
  });
});

describe("parseMyPapersFile validates entries (#65 review)", () => {
  it("rejects a list whose entries aren't papers", () => {
    expect(() => parseMyPapersFile("[{}]")).toThrow();
    expect(() =>
      parseMyPapersFile(
        JSON.stringify({ version: 2, followed: [{ nope: 1 }] }),
      ),
    ).toThrow();
  });
});

describe("My Papers file with research topics (#24)", () => {
  it("keeps a topic's level, threshold and cached matches", () => {
    const topic = {
      id: "topic:llm",
      type: "topic",
      value: "llm",
      level: "good",
      threshold: 0.3,
      matches: { a: 0.5 },
      evaluatedOn: "2026-10-30T00:00:00.000Z",
      addedOn: "2026-10-30T00:00:00.000Z",
    };
    const text = exportMyPapers({ followed, rules: [topic], exceptions: [] });
    expect(parseMyPapersFile(text).rules).toEqual([topic]);
  });
});

describe("exportNote", () => {
  it("says the file includes the abstracts of My research topics, only when there are some", () => {
    expect(exportNote(rules)).toBe("");
    const mine = { type: "topic", value: "Mine", research: ["A"] };
    expect(exportNote([...rules, mine])).toBe(
      "Includes the abstracts of your research topics",
    );
  });
});

describe("My Papers file with notes (#152)", () => {
  it("exports notes on any paper and reads them back, cleaned", () => {
    const notes = { a: "Ask about the study", z: "Not in My Papers" };
    const text = exportMyPapers({ followed, rules, exceptions: [], notes });
    expect(JSON.parse(text).notes).toEqual(notes);
    expect(parseMyPapersFile(text).notes).toEqual(notes);
    expect(
      parseMyPapersFile(
        JSON.stringify({
          version: 2,
          followed,
          notes: { a: " x ", b: 1, c: "" },
        }),
      ).notes,
    ).toEqual({ a: "x" });
  });
  it("reads a notes-only file (notes on papers not in My Papers)", () => {
    expect(
      parseMyPapersFile(
        JSON.stringify({ version: 2, followed: [], notes: { z: "n" } }),
      ),
    ).toMatchObject({ followed: [], notes: { z: "n" } });
  });
});

describe("exportNote with notes (#152)", () => {
  it("says the file includes your notes", () => {
    const mine = { type: "topic", value: "Mine", research: ["A"] };
    expect(exportNote(rules, { a: "x" })).toBe("Includes your notes");
    expect(exportNote([mine], { a: "x" })).toBe(
      "Includes your notes and the abstracts of your research topics",
    );
    expect(exportNote(rules, {})).toBe("");
  });
});

describe("ratings in the My Papers file (#203 Stage B)", () => {
  it("round-trips ratings", () => {
    const text = exportMyPapers({ followed: [], ratings: { a: 4 } });
    expect(JSON.parse(text).ratings).toEqual({ a: 4 });
    expect(parseMyPapersFile(text).ratings).toEqual({ a: 4 });
  });

  it("drops bad ratings and keeps the rest of the import", () => {
    const parsed = parseMyPapersFile(
      JSON.stringify({
        version: 2,
        followed: [{ id: "p" }],
        ratings: { x: 6, y: 3, z: "5", w: { n: 1 } },
      }),
    );
    expect(parsed.ratings).toEqual({ y: 3 });
    expect(parsed.followed).toEqual([{ id: "p" }]);
  });

  it("old files have no ratings", () => {
    expect(parseMyPapersFile(JSON.stringify([{ id: "p" }])).ratings).toEqual(
      {},
    );
    expect(
      parseMyPapersFile(JSON.stringify({ followed: [{ id: "p" }] })).ratings,
    ).toEqual({});
  });

  it("the export note mentions ratings", () => {
    expect(exportNote([], {}, { a: 1 })).toBe("Includes your ratings");
    expect(exportNote([], { a: "x" }, { a: 1 })).toBe(
      "Includes your notes and your ratings",
    );
  });
});

describe("disliked and attended in the My Papers file (#208)", () => {
  it("round-trips and cleans them; old files have none", () => {
    const text = exportMyPapers({
      followed: [],
      disliked: { a: true },
      attended: { b: { at: "2026-11-11T15:00:00.000Z", how: "auto" } },
    });
    const parsed = parseMyPapersFile(text);
    expect(parsed.disliked).toEqual({ a: true });
    expect(parsed.attended).toEqual({
      b: { at: "2026-11-11T15:00:00.000Z", how: "auto" },
    });
    expect(parseMyPapersFile(JSON.stringify([{ id: "p" }])).attended).toEqual(
      {},
    );
    expect(
      parseMyPapersFile(JSON.stringify({ followed: [], disliked: { x: 2 } }))
        .disliked,
    ).toEqual({});
  });
});

describe("My Papers file records its conference (#242)", () => {
  const vis = { id: "ieeevis2026", name: "IEEE VIS 2026" };
  const chi = { id: "chi2026", name: "CHI 2026" };

  it("export records the conference's id and name", () => {
    const parsed = JSON.parse(
      exportMyPapers({ followed, rules, conference: vis }),
    );
    expect(parsed.conference).toEqual(vis);
  });
  it("refuses a file from another conference, naming it", () => {
    const text = exportMyPapers({ followed, rules, conference: chi });
    expect(() => parseMyPapersFile(text, { conference: vis })).toThrow(
      "This file is from CHI 2026. Open it on that conference's Papers Navigator.",
    );
  });
  it("names the other conference by its id when the file has no name", () => {
    const text = JSON.stringify({ followed, conference: { id: "chi2026" } });
    expect(() => parseMyPapersFile(text, { conference: vis })).toThrow(
      "This file is from chi2026.",
    );
  });
  it("imports a file from the same conference as before", () => {
    const text = exportMyPapers({ followed, rules, conference: vis });
    expect(parseMyPapersFile(text, { conference: vis })).toEqual(
      parseMyPapersFile(exportMyPapers({ followed, rules })),
    );
    expect(parseMyPapersFile(text, { conference: vis }).followed).toEqual(
      followed,
    );
  });
  it("imports files without a conference (exported before #242)", () => {
    const old = exportMyPapers({ followed, rules });
    expect(JSON.parse(old)).not.toHaveProperty("conference");
    expect(parseMyPapersFile(old, { conference: vis }).followed).toEqual(
      followed,
    );
    expect(
      parseMyPapersFile(JSON.stringify(followed), { conference: vis }).followed,
    ).toEqual(followed);
  });
});
