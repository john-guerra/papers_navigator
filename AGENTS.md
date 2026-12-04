# AGENTS.md

Guidance for AI coding agents (Claude Code, Codex, Cursor, Copilot and others) working in this repository. `CLAUDE.md` only imports this file, so edit this one.

## What this is

A reusable conference paper navigator (semantic search + embedding map + filters + "My Papers" schedule). One codebase, one config per conference; first target IEEE VIS 2026 (Boston, US/Eastern); second ACM CHI 2026 (Barcelona, Europe/Madrid; spec `docs/superpowers/specs/2026-12-03-chi2026-design.md`). Design: `docs/superpowers/specs/2026-10-23-papers-navigator-design.md`; release stages in its §11 (Stage 1 = Explore + My Papers, Stage 2 = Clusters, Stage 3 = Advanced/live DR + ZADU).

## Commands

```sh
npm run dev                         # Framework preview
npm test                            # all Vitest tests
npx vitest run test/schedule.test.js -t "workshop"   # one test
npm run lint
npm run fonts                       # regenerate src/fonts/ (self-hosted fonts) from @fontsource-variable
npm run build                       # CONFERENCE=<id> selects the conference (default ieeevis2026)
.venv/bin/pytest pipeline           # Python tests
.venv/bin/pytest pipeline/tests/test_fetch_ieeevis.py::test_parse_paper
.venv/bin/python -m pipeline.fetch_ieeevis --conference ieeevis2026
.venv/bin/python -m pipeline.fetch_ieeevis --conference ieeevis2026 --refresh   # re-download paper/session pages (~8 min); prints change report
.venv/bin/python -m pipeline.fetch_sessions --conference ieeevis2026   # every program session (also plenaries, panels, meetups) → sessions.json, for Live (one request)
.venv/bin/python -m pipeline.fetch_sigchi --conference chi2026 [--file data/CHI_2026_program.json]   # SIGCHI program JSON → papers.raw.json + sessions.json (no keywords: see docs/notes/2026-12-03-chi2026-keywords.md)
.venv/bin/python -m pipeline.embed --conference ieeevis2026   # keeps the last map layout and topics when the papers barely changed or a few (≤5%) were added (placed among their 5 most similar); --relayout forces new projections; after editing config `clusters` or titles, run pipeline.clusters to recompute the topics
.venv/bin/python -m pipeline.short_labels --conference ieeevis2026 --llm lmstudio   # 1–2 word labels via local LM Studio (~50 min uncached); without --llm: cache + keyphrases
.venv/bin/python -m pipeline.clusters --conference ieeevis2026   # recompute topic clusters only (embed runs it too)
.venv/bin/python -m pipeline.topic_names --conference chi2026 --llm lmstudio   # optional LLM topic names (off by default: the word lists were more faithful on CHI)
scripts/deploy.sh ieeevis2026       # publishes to johnguerra.co — ask John first
```

## Architecture

- **Offline Python pipeline** (`pipeline/`): fetcher → `conferences/<id>/data/papers.raw.json` in the normalized format (`pipeline/normalize.py` = spec §5.2 contract, flat `sessionId`/`sessionName`) → `embed.py` writes `papers.json` (+ x/y from the first projection), `embeddings.bin` (Float32 LE, row i ↔ papers[i], 384 dims) and `projections/<method>.json` (`{id: [x, y]}`). `clusters.py` (run by embed) adds HDBSCAN topic clusters, on the first projection or (config `clusters.space` `"embedding"`) a 5-D cosine UMAP of the embeddings, over the types in `clusters.types` only: `cluster`/`clusterLabel` per paper + `clusters.json`; every other item keeps `cluster` null but gets its nearest topic as `clusterLabel`, and every item gets `topicFit` (`[{id, fit, label}]`: own topic plus up to 2 others ≥ 25%; 0% = a median paper's closeness, 100% = the 90th percentile of members) and `topicSource` (`map`/`nearest`); params/stop words in config `clusters`. Topic names are the c-TF-IDF word list unless `clusters.labelOverrides` (keyed by that word list) or `topic_names.py` (optional LM Studio names, committed in `topicNames.json`, keyed by the topic's member ids) rename them. `short_labels.py` adds `shortLabel`/`shortLabelSource` ("title" tool name, "llm" from localhost LM Studio cached in `pipeline/cache/short_labels/`, or "keyphrase" fallback; weak labels get a second try with prompt v3); committed `shortLabels.json` is the source of truth for LLM labels, so embed and fresh clones need no LM Studio; config `shortLabels`. `fetch_sigchi.py` reads the SIGCHI program JSON (scheme 7): one record per content in its earliest session, talk times from slot start + content-type durations (only `sigchi.timedTypes`), video-only items get `sessionId` `event-<id>` and no time. VIS fetcher falls back to session pages for workshops/challenges and decodes UTF-8 explicitly (the site sends no charset).
- **Framework site** (`src/`): data loaders in `src/data/` read the pipeline outputs for `CONFERENCE`; pure logic in `src/lib/` (search, filters, projections, followed store, schedule, share, time); UI widgets in `src/widgets/` and app glue in `src/components/`. Pages: `index.md` (Explore), `my-papers.md`.
- **Reactive widget contract** (https://reactivewidgets.org): an element whose `.value` is the selection and which emits/listens to `input`. Pages consume widgets with `view()` / `Generators.input()`. The followed store is an `EventTarget` with the same contract.
- Times and day boundaries always use the conference timezone (`src/lib/time.js`), never the device's.
- Conference specifics belong in `conferences/<id>/config.json`, never in pages or widgets.

## Gotchas

- John's npm widgets (`multi-auto-select`, `navio`, `vega-selected`) have a UMD `main`/`browser` field; import their ES builds explicitly (`…/dist/*.es(m).js`). Exception: `smart-labels` has an `exports` map (its "import" condition is the ES build) that blocks deep paths, so import it bare.
- `htl` is pinned to 0.3.1 (1.0.0's exports break Framework's resolver). The empty root `tsconfig.json` exists because vega 6 packages extend `../../tsconfig.json`.
- Inputs (`@observablehq/inputs`) only emit `input` once attached to the document — append widgets to `document.body` in jsdom tests.
- Framework caches data-loader output in `src/.observablehq/cache/` and only re-runs a loader when the loader file changes. After re-running the pipeline, editing `config.json` or changing `src/lib/paperMeta.js` (the papers loader derives `day`, `awardTier` and the type pill from it), `rm -rf src/.observablehq/cache/data` or the site serves stale data.
- `observablehq.config.js` `head`/`header` are JS template literals: a backslash in them (e.g. a regex) is silently eaten, so inline scripts there must avoid backslashes. `cleanUrls: false` because johnguerra.co (Apache) serves `my-papers.html`, not `/my-papers`.
- Offline (#15): `src/sw.js` is a classic service worker that `npm run build` copies to `dist/sw.js` via `scripts/buildSw.js`, stamping a hash of the built pages into `VERSION` so every deploy installs a new worker (Framework doesn't build it: `dynamicPaths` would turn it into an ES-module re-export stub). Registered from the `head` in `observablehq.config.js` on load, except on pages marked `data-sw-after-render` (Explore), which wait for their `papersnavigator:rendered` event so the precache doesn't compete with the first render (#124); absent in `npm run dev` (registration fails quietly). Bump the `vN` in its `VERSION` if the caching rules change.
- Fonts are self-hosted, never Google Fonts (#91). `src/fonts/` (committed) holds the .woff2 and `fonts.css`, both generated by `npm run fonts` (`scripts/fonts.js`) from the `@fontsource-variable/*` devDependencies (rerun after upgrading them). The `head` links `./fonts/fonts.css`, so Framework copies it to `_file/fonts/fonts.<hash>.css`, but not the .woff2 its url()s name: `scripts/copyStatic.js` copies them to `dist/_file/fonts/` (preview serves them from `src/fonts/` via `/_file/`). `@font-face` can't go in `style.css`: Framework bundles it with esbuild, which fails on `.woff2` url()s.
- Explore's first load (#124): only what the first list and map need is on the critical path. `embeddings.bin` loads after the first render (or on demand) through `src/lib/lazyEmbeddings.js`; don't reference a fetched `FileAttachment` from a cell the list or map depends on. navio is imported when its Options section opens. `d3` is imported explicitly in `index.md` so the page shares the widgets' node_modules copy instead of Framework's implicit npm one.
- Don't run `prettier --write` on `src/*.md` pages or whole folders: the pages are intentionally unformatted and Prettier reflows their inline HTML/htl templates (large diffs, changed whitespace). Format only the `.js`/`.css` files you touched.
- DR quality (#83): T&C are ours (`src/lib/drMetrics.js`, = sklearn; zadu-js ranks from 0 and scores slightly higher). Steadiness & Cohesiveness come from zadu-js, vendored in `src/vendor/zadu-js/` (npm 1.0.0 has no S&C; Framework exposes CommonJS `hdbscan-ts` only as a default export) — `test/drQuality.test.js` checks the copy against the pinned devDependency. The worker (`src/lib/drQuality.js`) imports its own module URL.
- Facets with no values in a conference's data are hidden (`hasFacetValues` in `src/lib/filters.js`): CHI has no keywords, so no Keyword facet and numbered topics fall back to their c-TF-IDF terms. Live's Discussion feed and post hashtag come from config `social`.
- Conference switcher (`src/lib/conferenceSwitch.js`, the header is a function of the page): links are each conference's absolute `siteUrl` + the same page, with `target="_self"`. Framework rewrites a relative `../<folder>/` into its own root and opens absolute links in a new tab otherwise.
- Vega-Lite interval brushes: drive them in tests with `view.signal("drag_x", …)`/`drag_y`, not `drag`.
- Vega event-stream filters can't read signals or params: `pointerdown[event.shiftKey || selectMode]` compiles but throws `_ is not defined` whenever `||` reaches `selectMode`, so the stream silently never fires (#234). Mark the DOM event in a capture listener instead (`event.selectRegion = true`) and filter on that. A test that only inspects the spec's strings can't catch this: drive the gesture (dispatch `pointerdown` on the plot's `path.background`, which carries a Vega item, then moves) and assert the result, e.g. `widget.brush()` (see `test/mapZoomWidget.test.js`).

## Product docs

- PRD (what to build, user stories with IDs): `docs/prd/2026-10-29-papers-navigator-prd.md`
- Visual design system + UX guidelines: `docs/DESIGN.md` (Google DESIGN.md format). UI work follows its tokens, vocabulary ("Add to My Papers" / "Remove", "Watch", "Matching papers") and reactive-widget rules; where it differs from the PRD or the redesign doc, DESIGN.md wins. Lint it with `npx @google/design.md lint docs/DESIGN.md` after editing.
- Selection/list redesign (option B chosen) and independent review: `docs/prd/2026-10-29-selection-redesign.md`, `docs/prd/2026-10-29-review.md`

## Workflow (issues, several agents in parallel)

- Work is tracked as GitHub issues in `john-guerra/papers_navigator`; each references PRD story IDs and has acceptance criteria. Milestones = release stages; labels `area:*`, `P0`–`P2`.
- Only pick issues labelled `agent-ready`. `needs-decision` means John hasn't decided yet — don't implement it.
- Claim an issue before starting: assign it / comment that you're on it, and add `in-progress`. One agent per issue.
- One issue = one branch `issue-<number>-<slug>` in its own git worktree (Claude Code: `EnterWorktree`; otherwise `git worktree add ../papersNavigator-<number> -b issue-<number>-<slug>`). Run `npm install` in the worktree.
- Base branch: `main` (Stage 1 merged 2026-10-29). Live site: https://johnguerra.co/viz/papersNavigator/ieeevis2026/ — deploy only with John's go-ahead.
- TDD; before opening a PR run `npm test`, `.venv/bin/pytest pipeline`, `npm run lint`, `npm run build`, and check UI changes in Chrome at 1600×1000 and 400×860. PR body says `Closes #<n>` (template in `.github/`).
- Avoid parallel edits to the same hot files: `src/index.md` and `src/style.css` are shared by most UI issues — keep changes there small and move logic into `src/lib/`, `src/components/`, `src/widgets/`. Regenerating `conferences/*/data/` (binary, large diffs) is its own issue; never in a feature PR.
- Comments/PRs written on GitHub on John's behalf start with "Claude (<model-and-version>) in behalf of John".

## Reference material (not committed)

- Previous implementations: `/Users/aguerra/workspace/chi2026_papers`, `/Users/aguerra/workspace/ieeevis2025_papers`.
- Exported Observable notebooks: `notebooks/*.tgz`, `data/chi2026-mypapers.tgz`.

## Conventions

- ES modules, double quotes, semicolons, 2-space indent; ESLint flat config + Prettier.
- Repo is **public**: don't commit `pipeline/cache/`, `*.tgz`, `data/`, or `papers.raw.json`.

Start every response with 🐈 and end it with 🙏🏼
