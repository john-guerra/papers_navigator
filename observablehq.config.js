import { loadConferenceConfig } from "./src/lib/conference.js";
import { footerHtml } from "./src/lib/footer.js";
import { appHeadLinks } from "./src/lib/webManifest.js";
import { pageMeta } from "./src/lib/seo.js";
import {
  conferenceSwitchHtml,
  loadAllConferenceConfigs,
} from "./src/lib/conferenceSwitch.js";

const conference = await loadConferenceConfig();
// For the brand's conference switcher (src/lib/conferenceSwitch.js)
const conferences = await loadAllConferenceConfigs();

export default {
  // Search results and tabs read "Explore | IEEE VIS 2026 Papers Navigator" (the navbar keeps
  // the short name)
  title: `${conference.name} Papers Navigator`,
  root: "src",
  // No "Previous page / Next page" cards: the nav already links every page
  pager: false,
  output: "dist",
  pages: [
    { name: "Explore", path: "/" },
    { name: "My Papers", path: "/my-papers" },
    { name: "Live", path: "/live" },
    { name: "Researchers", path: "/authors" },
    { name: "About", path: "/about" },
  ],
  // A function of the page (Framework passes {title, data, path}): each page gets its own
  // description, canonical URL and social card (src/lib/seo.js)
  head: ({ title, path }) => `<link rel="stylesheet" href="./fonts/fonts.css">
${pageMeta(conference, { title, path })}
${appHeadLinks(conference)}
<script>
  // Phone bottom tab bar (#110): let env(safe-area-inset-*) report the home indicator and notch
  // (Framework writes the viewport meta; this runs right after it, before the page draws)
  const viewport = document.querySelector("meta[name=viewport]");
  if (viewport && !viewport.content.includes("viewport-fit")) viewport.content += ", viewport-fit=cover";
  // Apply the saved Appearance before the page draws (no flash); see src/lib/theme.js
  try {
    const theme = localStorage.getItem("papersNavigator:theme");
    if (theme === "light" || theme === "dark") document.documentElement.dataset.theme = theme;
  } catch (error) {}
  // My Papers in one column (#160, #162): the sections you opened, so style.css folds the others
  // from the first paint; src/components/collapsibleSections.js keeps it current
  document.documentElement.dataset.openSections = "";
  try {
    const open = JSON.parse(localStorage.getItem("papersNavigator:openSections") || "[]");
    if (Array.isArray(open)) document.documentElement.dataset.openSections = open.join(" ");
  } catch (error) {}
  // Explore's intro (#174) is open unless you closed it: style.css folds it by this from the first
  // paint; src/components/intro.js keeps it current
  document.documentElement.dataset.intro = "open";
  try {
    if (localStorage.getItem("papersNavigator:intro") === "closed") document.documentElement.dataset.intro = "closed";
  } catch (error) {}
  // Offline after first load (#15): src/sw.js, copied to dist/sw.js by npm run build.
  // Relative URL: the site lives in a subfolder. (No sw.js in npm run dev: it fails quietly.)
  // A page marked data-sw-after-render (Explore, #124) registers it only once its program is on
  // screen (it dispatches papersnavigator:rendered), so the worker's precache doesn't compete
  // with the first render on a first visit; a minute after load at the latest.
  if ("serviceWorker" in navigator) {
    let loaded = false;
    let rendered = false;
    let registered = false;
    const register = () => {
      if (registered) return;
      registered = true;
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    };
    addEventListener("papersnavigator:rendered", () => {
      rendered = true;
      if (loaded) register();
    });
    addEventListener("load", () => {
      loaded = true;
      if (rendered || !document.querySelector("[data-sw-after-render]")) register();
      else setTimeout(register, 60000);
    });
  }
</script>
<script type="module">
  // Highlight the current page in the navbar ("/index", "/index.html" and "/" are the same page)
  const page = (path) => {
    for (const suffix of ["/index.html", "/index"]) if (path.endsWith(suffix)) return path.slice(0, -suffix.length + 1);
    return path;
  };
  for (const a of document.querySelectorAll(".navbar-links a, .tabbar a"))
    if (page(new URL(a.href).pathname) === page(location.pathname)) a.setAttribute("aria-current", "page");
  // The conference switcher (a details menu) closes on Escape or a click outside it; Escape from
  // inside it puts focus back on its button, not on a link that is now hidden
  const closeSwitch = (event) => {
    const open = document.querySelector(".conference-switch[open]");
    if (!open || !(event.key === "Escape" || (event.type === "click" && !open.contains(event.target)))) return;
    const hadFocus = open.contains(document.activeElement);
    open.open = false;
    if (event.key !== "Escape") return;
    // This Escape was the menu's: the page's own Escape handlers (Explore's panels) don't get it
    event.stopImmediatePropagation();
    if (hadFocus) open.querySelector("summary").focus();
  };
  document.addEventListener("click", closeSwitch);
  // Capture on window: runs before any page handler
  addEventListener("keydown", closeSwitch, true);
  // A page restored by the back button comes back as it was left, menu open included
  addEventListener("pageshow", () => {
    const open = document.querySelector(".conference-switch[open]");
    if (open) open.open = false;
  });
</script>`,
  // No left sidebar; a Bootstrap-style navbar instead. On phones (< 640px) its links move to a
  // bottom tab bar (DESIGN.md → Nav bar); the Options button is revealed by pages that have
  // options (Explore). Both badges show the My Papers count (src/components/badge.js).
  // A function of the page: the brand's conference switcher links to this page elsewhere.
  sidebar: false,
  header: ({ path }) => `<nav class="navbar" aria-label="Main">
  ${conferenceSwitchHtml(conference, conferences, path)}
  <div class="navbar-links">
    <a href="./">Explore</a>
    <a href="./my-papers">My Papers <span class="badge-my-papers" hidden></span></a>
    <a href="./live">Live</a>
    <a href="./authors">Researchers</a>
    <a href="./about">About</a>
  </div>
  <button class="navbar-options" aria-controls="filters-panel" aria-expanded="false" hidden>⚙ Options</button>
</nav>
<nav class="tabbar" aria-label="Pages">
  <a href="./">Explore</a>
  <a href="./my-papers">My Papers <span class="badge-my-papers" hidden></span></a>
  <a href="./live">Live</a>
  <a href="./authors">Researchers</a>
  <a href="./about">About</a>
</nav>`,
  // Credits, license, source and feedback links (#189): request-free, see src/lib/footer.js
  footer: footerHtml(),
  search: false,
  // johnguerra.co (Apache) serves my-papers.html, not /my-papers
  cleanUrls: false,
  style: "style.css",
  // No Google Fonts (#91): the DESIGN.md fonts are self-hosted, linked from the head. An
  // empty list also drops Framework's default Source Serif 4 from Google.
  globalStylesheets: [],
};
