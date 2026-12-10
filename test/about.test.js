import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  STORAGE_ITEMS,
  conferenceDateRange,
  dataLicense,
  hostName,
} from "../src/lib/about.js";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf-8");

/** App sources (pages + lib + components + widgets), not Framework's cache. */
function appSources() {
  const files = ["../src/index.md", "../src/my-papers.md", "../src/authors.md"];
  for (const dir of ["lib", "components", "widgets"])
    for (const name of readdirSync(new URL(`../src/${dir}/`, import.meta.url)))
      if (name.endsWith(".js")) files.push(`../src/${dir}/${name}`);
  return files.map(read).join("\n");
}

describe("About page privacy facts", () => {
  it("lists every localStorage key the app writes", () => {
    const source = appSources();
    const keys = new Set();
    // `papersNavigator:${conferenceId}:followed` and "papersNavigator:theme"
    for (const match of source.matchAll(
      /papersNavigator:(\$\{[^}]+\}:)?([A-Za-z]+)/g,
    ))
      keys.add(`papersNavigator:${match[1] ? "<id>:" : ""}${match[2]}`);
    // the followed store's backup, `${key}:backup`
    if (/`\$\{key\}:backup`/.test(read("../src/lib/followed.js")))
      keys.add("papersNavigator:<id>:followed:backup");
    const listed = STORAGE_ITEMS.map((d) => d.key);
    expect(keys.size).toBeGreaterThan(5);
    for (const key of keys) expect(listed).toContain(key);
  });

  it("lists the two-way transfer keys in plain words", () => {
    const by = Object.fromEntries(STORAGE_ITEMS.map((d) => [d.key, d.what]));
    expect(by["papersNavigator:<id>:sync"]).toMatch(/version/);
    expect(by["papersNavigator:<id>:syncUndo"]).toMatch(/7 days/);
    expect(by["papersNavigator:<id>:syncUndo"]).toMatch(/Delete saved copies/);
    expect(by["papersNavigator:<id>:syncSnapshots"]).toMatch(/at most 3/);
    expect(by["papersNavigator:<id>:syncSnapshots"]).toMatch(/14 days/);
    expect(by["papersNavigator:<id>:syncSnapshots"]).toMatch(
      /Delete saved copies/,
    );
  });

  it("Delete your data says how long transfer copies stay and how to remove them", () => {
    const about = read("../src/about.md");
    const section = about.slice(
      about.indexOf("### Delete your data"),
      about.indexOf("\n## ", about.indexOf("### Delete your data")),
    );
    expect(section).toMatch(/7 days/);
    expect(section).toMatch(/14 days/);
    expect(section).toContain("**Delete saved copies**");
    // the code keeps those promises
    expect(read("../src/lib/sync/expire.js")).toMatch(/UNDO_DAYS = 7;/);
    expect(read("../src/lib/sync/expire.js")).toMatch(/SNAPSHOT_DAYS = 14;/);
    expect(read("../src/components/importHistory.js")).toContain(
      '"Delete saved copies"',
    );
    // and undoing an import says what importing the file again does
    expect(about).toMatch(/again applies its changes again/);
  });

  it("the page, nav and service worker know about about.html", () => {
    expect(read("../observablehq.config.js")).toMatch(/path: "\/about"/);
    expect(read("../observablehq.config.js")).toContain('href="./about"');
    expect(read("../src/sw.js")).toContain('"./about.html"');
    expect(read("../src/about.md")).toContain("STORAGE_ITEMS");
  });
});

describe("conferenceDateRange", () => {
  it("formats days within one month", () => {
    expect(
      conferenceDateRange(["2026-11-09", "2026-11-08", "2026-11-13"]),
    ).toBe("November 8–13, 2026");
  });

  it("formats days across months and years", () => {
    expect(conferenceDateRange(["2027-04-29", "2027-05-02"])).toBe(
      "April 29 – May 2, 2027",
    );
    expect(conferenceDateRange(["2026-12-31", "2027-01-01"])).toBe(
      "December 31, 2026 – January 1, 2027",
    );
  });

  it("handles one day and no days", () => {
    expect(conferenceDateRange(["2026-11-08"])).toBe("November 8, 2026");
    expect(conferenceDateRange([])).toBe("");
    expect(conferenceDateRange()).toBe("");
  });
});

describe("hostName", () => {
  it("returns the host without www", () => {
    expect(hostName("https://ieeevis.org/year/2026")).toBe("ieeevis.org");
    expect(hostName("https://www.example.com/x")).toBe("example.com");
    expect(hostName("not a url")).toBe("");
  });
});

describe("dataLicense", () => {
  const chi = {
    name: "CC BY-NC-SA 4.0",
    url: "https://creativecommons.org/licenses/by-nc-sa/4.0/",
    source: "SIGCHI program",
    sourceUrl: "https://programs.sigchi.org/chi/2026",
  };

  it("is the configured license, for About's data-source line", () => {
    expect(dataLicense({ dataLicense: chi })).toEqual(chi);
  });

  it("is null without one (IEEE VIS), or when a link isn't a web address", () => {
    expect(dataLicense({})).toBeNull();
    expect(
      dataLicense({ dataLicense: { ...chi, url: "javascript:x" } }),
    ).toBeNull();
    expect(dataLicense({ dataLicense: { ...chi, name: "" } })).toBeNull();
  });

  it("keeps the license when the source has no link", () => {
    expect(
      dataLicense({ dataLicense: { ...chi, sourceUrl: undefined } }),
    ).toEqual({
      ...chi,
      sourceUrl: null,
    });
  });
});

describe("About: data and topics follow the conference's config", () => {
  it("dataSourceText: one program file (SIGCHI) or program pages (default)", async () => {
    const { dataSourceText } = await import("../src/lib/about.js");
    expect(dataSourceText({ fetcher: "sigchi" })).toMatch(/program file/);
    expect(dataSourceText({ fetcher: "sigchi" })).not.toMatch(
      /one request per second/,
    );
    expect(dataSourceText({})).toMatch(/one request per second/);
  });

  it("topicsText: map positions by default; embeddings and clustered types when configured", async () => {
    const { topicsText } = await import("../src/lib/about.js");
    expect(topicsText({})).toMatch(/clustering on the map positions/);
    const chi = topicsText({
      clusters: { space: "embedding", types: ["paper", "journal"] },
    });
    expect(chi).not.toMatch(/map positions/);
    expect(chi).toMatch(/embeddings/);
    expect(chi).toMatch(/papers and journal articles/);
    expect(chi).toMatch(/closest topic/);
  });
});
