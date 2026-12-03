// The navbar brand, and the conference switcher it becomes when the repo has more than one
// conference. Built into the header at build time (observablehq.config.js), so the browser
// gets plain links to each conference's siteUrl, landing on the same page there. Absolute
// URLs because Framework rewrites a relative "../<folder>/" link into its own root.
import { readdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const conferencesDir = fileURLToPath(
  new URL("../../conferences/", import.meta.url),
);

const escape = (s) =>
  String(s).replace(
    /[&<>"]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
  );

/** Every conferences/<id>/config.json. */
export async function loadAllConferenceConfigs(dir = conferencesDir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const configs = [];
  for (const entry of entries.filter((e) => e.isDirectory())) {
    try {
      configs.push(
        JSON.parse(await readFile(`${dir}${entry.name}/config.json`, "utf-8")),
      );
    } catch {
      // A folder without a config isn't a conference
    }
  }
  return configs;
}

/** "live.html" for "/live", "" for Explore (cleanUrls: false: johnguerra.co serves x.html). */
function pageFile(path) {
  const name = String(path ?? "/").replace(/^\//, "");
  return name === "" || name === "index" ? "" : `${name}.html`;
}

/** The brand link, or with several conferences a menu of them (newest first, like the landing
 * page) linking to `path` in each. A conference without a siteUrl has nowhere to link. */
export function conferenceSwitchHtml(current, configs, path) {
  const label = `${escape(current.name)} Papers`;
  const others = configs.filter((c) => c.id !== current.id && c.siteUrl);
  if (others.length === 0)
    return `<a class="navbar-brand" href="./">${label}</a>`;
  const items = [current, ...others]
    .sort((a, b) => (b.days?.[0] ?? "").localeCompare(a.days?.[0] ?? ""))
    .map((c) =>
      c.id === current.id
        ? `<li><a href="./" aria-current="true">${escape(c.name)}</a></li>`
        : `<li><a href="${escape(c.siteUrl)}${pageFile(path)}" target="_self">${escape(c.name)}</a></li>`,
    )
    .join("");
  return `<details class="conference-switch">
    <summary class="navbar-brand" aria-label="${label}: switch conference">${label}</summary>
    <ul class="conference-switch-menu">${items}</ul>
  </details>`;
}
