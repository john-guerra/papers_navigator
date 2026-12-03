import { JSDOM } from "jsdom";
import { describe, expect, it } from "vitest";
import {
  conferenceSwitchHtml,
  loadAllConferenceConfigs,
} from "../src/lib/conferenceSwitch.js";

const chi = {
  id: "chi2026",
  name: "CHI 2026",
  days: ["2026-04-13", "2026-04-17"],
  deployDir: "papersNavigator/chi2026",
  siteUrl: "https://example.org/viz/papersNavigator/chi2026/",
};
const vis = {
  id: "ieeevis2026",
  name: "IEEE VIS 2026",
  days: ["2026-11-08", "2026-11-13"],
  deployDir: "papersNavigator/ieeevis2026",
  siteUrl: "https://example.org/viz/papersNavigator/ieeevis2026/",
};
const dom = (html) => new JSDOM(`<nav>${html}</nav>`).window.document;

describe("conferenceSwitchHtml", () => {
  it("is the plain brand link when there is one conference", () => {
    const doc = dom(conferenceSwitchHtml(vis, [vis], "/live"));
    expect(doc.querySelector("details")).toBeNull();
    const brand = doc.querySelector("a.navbar-brand");
    expect(brand.textContent).toBe("IEEE VIS 2026 Papers");
    expect(brand.getAttribute("href")).toBe("./");
  });

  it("lists every conference, newest first, the current one marked", () => {
    const doc = dom(conferenceSwitchHtml(chi, [chi, vis], "/"));
    expect(doc.querySelector("summary").textContent).toContain(
      "CHI 2026 Papers",
    );
    const items = [...doc.querySelectorAll(".conference-switch-menu li > *")];
    expect(items.map((a) => a.textContent.trim())).toEqual([
      "IEEE VIS 2026",
      "CHI 2026",
    ]);
    expect(items[1].getAttribute("aria-current")).toBe("true");
    expect(items[0].hasAttribute("aria-current")).toBe(false);
    // The current conference is where you are: not a link (it used to lead to Explore)
    expect(items[1].tagName).toBe("SPAN");
    expect(items[0].tagName).toBe("A");
  });

  it("links to the same page on the other conference's site", () => {
    const at = (path) =>
      dom(conferenceSwitchHtml(chi, [chi, vis], path))
        .querySelector(".conference-switch-menu a")
        .getAttribute("href");
    const site = "https://example.org/viz/papersNavigator/ieeevis2026/";
    expect(at("/live")).toBe(`${site}live.html`);
    expect(at("/my-papers")).toBe(`${site}my-papers.html`);
    expect(at("/")).toBe(site);
    expect(at("/index")).toBe(site);
    // Framework opens absolute links in a new tab unless they name a target
    const other = dom(conferenceSwitchHtml(chi, [chi, vis], "/")).querySelector(
      ".conference-switch-menu a",
    );
    expect(other.getAttribute("target")).toBe("_self");
  });

  it("escapes conference names", () => {
    const odd = { ...vis, id: "x", name: "A <b> & C" };
    const html = conferenceSwitchHtml(chi, [chi, odd], "/");
    expect(html).not.toContain("<b>");
    expect(dom(html).body.textContent).toContain("A <b> & C");
  });
});

describe("conferenceSwitchHtml without a siteUrl", () => {
  it("leaves out a conference with no siteUrl (it has nowhere to link)", () => {
    const local = { ...vis, siteUrl: undefined };
    const doc = dom(conferenceSwitchHtml(chi, [chi, local], "/"));
    expect(doc.querySelector("details")).toBeNull();
  });
});

describe("loadAllConferenceConfigs", () => {
  it("reads every conference folder's config", async () => {
    const ids = (await loadAllConferenceConfigs()).map((c) => c.id);
    expect(ids).toContain("ieeevis2026");
  });
});
