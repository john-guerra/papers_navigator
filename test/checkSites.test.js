import { describe, expect, it } from "vitest";
import { unreachableSites } from "../scripts/checkSites.js";

const vis = {
  id: "ieeevis2026",
  name: "IEEE VIS 2026",
  siteUrl: "https://example.org/vis/",
};
const chi = {
  id: "chi2026",
  name: "CHI 2026",
  siteUrl: "https://example.org/chi/",
};
const local = { id: "x", name: "Local" };
const fetchWith = (status) => async (url) => ({
  ok: status[url] === 200,
  status: status[url] ?? 404,
});

describe("unreachableSites", () => {
  it("lists the other conferences whose site isn't live (the menu would link to a 404)", async () => {
    const fetch = fetchWith({ "https://example.org/vis/": 200 });
    expect(
      await unreachableSites([vis, chi, local], "ieeevis2026", fetch),
    ).toEqual([
      { name: "CHI 2026", siteUrl: "https://example.org/chi/", status: 404 },
    ]);
  });

  it("doesn't check the conference being deployed, nor one without a siteUrl", async () => {
    const asked = [];
    const fetch = async (url) => (asked.push(url), { ok: true, status: 200 });
    expect(await unreachableSites([vis, chi, local], "chi2026", fetch)).toEqual(
      [],
    );
    expect(asked).toEqual(["https://example.org/vis/"]);
  });

  it("passes a timeout signal and names the site that timed out", async () => {
    let signal;
    const fetch = async (url, options) => {
      signal = options.signal;
      const error = new Error("The operation was aborted due to timeout");
      error.name = "TimeoutError";
      throw error;
    };
    const down = await unreachableSites([vis, chi], "chi2026", fetch);
    expect(signal).toBeInstanceOf(AbortSignal);
    expect(down).toHaveLength(1);
    expect(down[0].siteUrl).toBe("https://example.org/vis/");
    expect(down[0].status).toMatch(/timed out after \d+ s/);
  });

  it("counts a network failure as unreachable", async () => {
    const fetch = async () => {
      throw new Error("offline");
    };
    expect(await unreachableSites([vis, chi], "chi2026", fetch)).toEqual([
      {
        name: "IEEE VIS 2026",
        siteUrl: "https://example.org/vis/",
        status: "offline",
      },
    ]);
  });
});
