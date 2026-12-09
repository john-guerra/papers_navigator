---
title: My Papers
toc: false
---

```js
import { createFollowedStore, resolveFollowed } from "./lib/followed.js";
import { startSyncTracking } from "./lib/sync/track.js";
import { createSyncMeta } from "./lib/sync/meta.js";
import { exportTransfer } from "./lib/sync/exportFile.js";
import { renderTransferImport } from "./components/transferImport.js";
import { renderImportHistory } from "./components/importHistory.js";
import { enableFileDrop, renderSendToDevice } from "./components/sendToDevice.js";
import { applyRules, createMyPapers, createRulesStore, filterByReason, normalizeRule, pickReason, reasonOptions, ruleOnlyCount } from "./lib/rules.js";
import { facetValues } from "./lib/filters.js";
import { renderWatching } from "./components/watching.js";
import { showToast } from "./components/toast.js";
import { groupIntoSlots, nowNext, scheduleSummary } from "./lib/schedule.js";
import { afterFirstPaint, startTopicRefresh } from "./lib/researchTopics.js";
import { createDismissedStore, recommendPapers, recommendReason, recommendationInputs } from "./lib/recommend.js";
import { addWithUndo } from "./lib/selection.js";
import { renderRecommended } from "./components/recommended.js";
import { getEmbedder } from "./lib/embedder.js";
import { lazyLoader, relatedPapers, toMatrix } from "./lib/search.js";
import { createPaperRoute } from "./components/paperRoute.js";
import { paperPanel } from "./components/paperPanel.js";
import { renderItinerary } from "./components/itinerary.js";
import { renderNowNext } from "./components/nowNext.js";
import { PapersList, conferenceLink } from "./widgets/papersList.js";
import { authorUrl } from "./lib/authors.js";
import { decodeShareHash, decodeShareWatches, resolveShortIds, shareUrl } from "./lib/share.js";
import { withParams } from "./lib/urlState.js";
import { deviceLabel, exportNote, parseMyPapersFile } from "./lib/myPapersFile.js";
import { createNotesStore, importedNotesText, notesCount } from "./lib/notes.js";
import { createRatingsStore, importedRatingsText } from "./lib/ratings.js";
import { createDislikedStore, importedDislikedText } from "./lib/disliked.js";
import { createAttendedStore, importedAttendedText } from "./lib/attended.js";
import { bindNoteMarkers } from "./components/noteMarkers.js";
import { bindRatingMarkers } from "./components/ratingMarkers.js";
import { renderShareBanner, renderShareButton, renderShareDialog } from "./components/shareDialog.js";
import { bindMyPapersBadge } from "./components/badge.js";
import { arrangeMyPapers } from "./components/myPapersLayout.js";
import { collapsibleSections } from "./components/collapsibleSections.js";
import { clearMyPapers } from "./components/clearMyPapers.js";
import { segmentedControl } from "./widgets/segmentedControl.js";
import { conferenceZone } from "./lib/time.js";
import { PHONE_QUERY, matches } from "./lib/breakpoints.js";
import { facetFilter, facetStrip } from "./widgets/facetStrip.js";
import { renderReviewList } from "./components/reviewList.js";
import { REVIEW_DEFAULT, groupRows, listFromStorage, reviewFacets, reviewRows } from "./lib/review.js";
import { dataNote, storageBanner } from "./components/dataSafety.js";
import { backupDue, dataTotal, dismissBackup, isIosSafariTab, requestPersistence } from "./lib/storageHealth.js";
```

```js
const conference = FileAttachment("data/conference.json").json();
const papers = FileAttachment("data/papers.json").json();
// Never read before first paint: only by the background evaluation of research topics (#24)
// and when a paper's details need related papers (#70). The service worker precaches it with
// the page, so after one visit it's there offline too.
const embeddingsFile = FileAttachment("data/embeddings.bin");
// Session names for a session note's clash on Import (two-way transfer); read only then
const sessionsFile = FileAttachment("data/sessions.json");
```

```js
const tz = conference.timezone;
// "ET" (config timezoneLabel, else from the zone; DESIGN.md → Vocabulary)
const tzLabel = conferenceZone(conference);
// My Papers = papers added by hand ∪ papers of watched people/institutions − exceptions (#5)
const followedStore = createFollowedStore(conference.id);
const rulesStore = createRulesStore(conference.id);
const store = createMyPapers({ followed: followedStore, rules: rulesStore, papers });
const followed = Generators.input(store);
const rulesState = Generators.input(rulesStore);
invalidation.then(bindMyPapersBadge(store));
// Paper notes (#152): on this device only (and in the export file), never in links
const notesStore = createNotesStore(conference.id);
invalidation.then(() => notesStore.dispose());
const notesState = Generators.input(notesStore);
// Ratings (#203, Live page): on this device only, in the export file (Stage B)
const ratingsStore = createRatingsStore(conference.id);
invalidation.then(() => ratingsStore.dispose());
const ratingsState = Generators.input(ratingsStore);
// Not for me and attended papers (#208): on this device only, in the export file
const dislikedStore = createDislikedStore(conference.id);
const attendedStore = createAttendedStore(conference.id);
invalidation.then(() => (dislikedStore.dispose(), attendedStore.dispose()));
invalidation.then(startSyncTracking(conference.id, { followed: followedStore, rules: rulesStore, notes: notesStore, ratings: ratingsStore, disliked: dislikedStore, attended: attendedStore }));
const attendedState = Generators.input(attendedStore);
const dislikedState = Generators.input(dislikedStore);
// Stage E: how many things you'd lose without a backup (storageHealth.js)
const dataCount = () => dataTotal({ followed: followedStore, ratings: ratingsStore, notes: notesStore, disliked: dislikedStore, attended: attendedStore });
// The review count line (filled by the list cell)
const reviewCountLine = html`<span></span>`;
// The embeddings, loaded once on first need (a failed load, e.g. offline, is retried)
const loadMatrix = lazyLoader(async () => toMatrix(await embeddingsFile.arrayBuffer(), papers.length));
// Research topics (#24): their cached matches show right away; after first paint the model
// loads in the background (not with Save-Data) to re-evaluate them against this program
const topicRefresh = startTopicRefresh({
  rules: rulesStore,
  papers,
  loadEmbedder: getEmbedder,
  loadMatrix,
  onRefresh: ({ updated, ms }) => console.info(`Research topics re-evaluated in ${ms} ms (${updated} updated)`),
});
invalidation.then(() => topicRefresh.stop());
const topicStatus = Generators.input(topicRefresh);
// Survives re-renders: the reason filter's choice (#7)
const reasonState = { key: "all" };
// Debug: ?now=2026-11-10T15:14:00Z pretends it is that moment (and freezes the clock)
const nowParam = new URLSearchParams(location.search).get("now");
// Survives re-renders: selected day and open slots of the itinerary
const itineraryState = {};
```

```js
// Ticks every 30 s so the Now / Next card stays current while the tab is open
const now = Generators.observe((notify) => {
  if (nowParam) return void notify(new Date(nowParam));
  notify(new Date());
  const timer = setInterval(() => notify(new Date()), 30_000);
  return () => clearInterval(timer);
});
```

```js
const { items, missing } = resolveFollowed(followed, papers);
// Reason filter (#7, US5.5): the itinerary and the list show papers kept for one reason
const reasonKeys = new Set(["all", "manual", "rated", "live", "recommended", "shared", "author", ...rulesState.rules.map((r) => r.id)]);
if (!reasonKeys.has(reasonState.key)) reasonState.key = "all";
// One options array: Inputs.select matches the value by identity
const reasonChoices = reasonOptions(items, rulesState.rules);
const reasonInput = Inputs.select(reasonChoices, {
  label: "Show",
  format: (d) => d.label,
  value: pickReason(reasonChoices, reasonState.key),
});
const reasonChoice = Generators.input(reasonInput);
```

```js
reasonState.key = reasonChoice.key;
const shownItems = filterByReason(items, reasonChoice.key);
const schedule = groupIntoSlots(shownItems, tz);
// Now / Next answers "where do I go" for all of My Papers, whatever the filter
const fullSchedule = reasonChoice.key === "all" ? schedule : groupIntoSlots(items, tz);
```

```js
const current = nowNext(fullSchedule.days, now, tz, { conferenceDays: conference.days });
```

<h1>My Papers <small>(${items.length})</small></h1>
${paperDetail}

```js
const hash = Generators.observe((notify) => {
  const update = () => notify(location.hash);
  update();
  addEventListener("hashchange", update);
  return () => removeEventListener("hashchange", update);
});
```

```js
const shared = resolveShortIds(decodeShareHash(hash), papers);
// keeps history.state: it counts the open paper details (#70); removes only the share link's
// own keys, so other fragment pairs (#92) stay
const clearHash = () => history.replaceState(history.state, "", withParams(location.href, new URLSearchParams(), ["follow", "watch"]));
const sharedReason = () => shared.ids.map((id) => ({ id, reason: "📱 shared", addedOn: new Date().toISOString() }));
const banner = html`<div></div>`;
// Watch rules from the link (#49) are only ever added, never used to remove local ones (even
// on Replace: losing someone's watches by accident is worse than an extra rule)
const sharedWatches = decodeShareWatches(hash);
const addSharedWatches = () => applyRules(store, rulesStore, sharedWatches);
if (shared.ids.length || shared.unknown.length || sharedWatches.length) {
  const done = () => {
    clearHash();
    banner.replaceChildren();
  };
  // Replace only touches papers added by hand (watch rules stay); it asks inline first and
  // keeps a backup, so it can be undone (#4)
  const mine = new Set(followedStore.value.map((d) => d.id));
  banner.append(
    renderShareBanner(
      {
        ...shared,
        watches: sharedWatches,
        // "already" counts all of My Papers (watched too); Replace only touches hand-added ones
        already: shared.ids.filter((id) => store.has(id)).length,
        // read when Replace is clicked, so they reflect any change since the link opened
        current: () => followedStore.value.length,
        watched: () => store.value.filter((d) => !d.manual).length,
      },
      {
        onMerge: () => (followedStore.merge(sharedReason()), addSharedWatches(), done()),
        onReplace: () => {
          const undoList = followedStore.replace(sharedReason());
          const { undo: undoRules } = addSharedWatches();
          const undo = () => (undoList(), undoRules());
          done();
          showToast(`Replaced your list with ${shared.ids.length} shared papers`, { actionLabel: "Undo", onAction: undo, focusAction: true });
        },
        onIgnore: done,
      },
    ),
  );
  // A link always opens in a Safari tab on iOS; the Home Screen app has its own storage
  if (isIosSafariTab()) banner.append(html`<p class="send-hint">Using the Home Screen app? Use Import JSON there.</p>`);
}
display(banner);
```

<!-- Desktop: main column + a side column for the list tools, Watching and Recommended
     (DESIGN.md → Layout); src/components/myPapersLayout.js moves the .mp-* sections -->
<div class="my-papers-layout">
<div class="mp-main">
<div class="mp-view"><div class="my-papers-tools">${viewInput} ${reasonInput}</div>${newNotice}</div>
<div class="mp-tools"><div class="my-papers-tools">${shareButton} ${exportButton}${exportNoteText} ${importInput} ${restoreButton} ${clearControl}</div><div>${sharePanel}</div><div>${importStatus}</div>${importHistory}${dataSafetyBox}</div>

```js
// Created once (no dependency on the followed list) so following/unfollowing keeps the choice
const isSmall = matches(PHONE_QUERY);
const initialDays = groupIntoSlots(resolveFollowed(store.value, papers).items, tz).days;
const liveAtLoad = nowNext(initialDays, nowParam ? new Date(nowParam) : new Date(), tz, { conferenceDays: conference.days });
// A segmented control, not native radios (DESIGN.md → My Papers, phone)
const viewInput = segmentedControl(["Now / Next", "Itinerary"], {
  value: isSmall && liveAtLoad ? "Now / Next" : "Itinerary",
  label: "View",
});
const viewMode = Generators.input(viewInput);
```

```js
const sharePanel = html`<div></div>`;
// The link carries hand-added papers plus watch rules; the phone recomputes watched papers
const currentShareUrl = () => shareUrl(followedStore.value, papers, location.href, rulesStore.value.rules);
const toggleSharePanel = () =>
  sharePanel.childElementCount
    ? sharePanel.replaceChildren()
    : sharePanel.replaceChildren(
        renderShareDialog(currentShareUrl(), {
          count: followedStore.value.length,
        }),
      );
// Phones get the native share sheet; laptops keep the QR panel (#16)
const shareButton = renderShareButton({
  narrow: matches(PHONE_QUERY),
  share: navigator.share?.bind(navigator),
  url: currentShareUrl,
  count: () => followedStore.value.length,
  title: conference.name,
  onFallback: toggleSharePanel,
});
// Two-way transfer: the page's stores, so an import updates them (src/lib/sync/apply.js)
const syncCtx = { stores: { followed: followedStore, rules: rulesStore, notes: notesStore, ratings: ratingsStore, disliked: dislikedStore, attended: attendedStore }, meta: createSyncMeta(conference.id), conferenceId: conference.id };
const exportButton = html`<button>Export JSON</button>`;
// Versions from the values themselves, so none is left out of a transfer (sync/exportFile.js)
const exportText = () => exportTransfer({ followed: followedStore.value, rules: rulesStore.value.rules, exceptions: rulesStore.value.exceptions, notes: notesStore.value, ratings: ratingsStore.value, disliked: dislikedStore.value, attended: attendedStore.value }, syncCtx.meta, { deviceName: deviceLabel(), conference });
const downloadFile = (file) => {
  const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(file), download: file.name });
  a.click();
  URL.revokeObjectURL(a.href);
};
const recordExport = () => {
  // The backup nudge counts from here (Stage E)
  try {
    localStorage.setItem(`papersNavigator:${conference.id}:lastExport`, JSON.stringify({ at: new Date().toISOString(), count: dataCount() }));
  } catch {
    // the nudge just shows again
  }
  // the data note listens (no reference back: cells can't depend on each other both ways)
  dispatchEvent(new Event("papersnavigator:exported"));
};
// Also from the data note, the backup nudge and the storage banner (Stage E)
const exportNow = () => (downloadFile(new File([exportText()], `${conference.id}-my-papers.json`, { type: "application/json" })), recordExport());
exportButton.onclick = exportNow;
const importInput = html`<label class="import">Import JSON <input type="file" accept="application/json,.json"></label>`;
const importStatus = html`<div class="import-status"></div>`;
// "Undo this import" (7 days, also after a reload) and the copies saved before each import
const importHistory = renderImportHistory(syncCtx, { tz, papers });
// One path for a picked file, a dropped file and pasted text
const importText = async (text, name) => {
  const file = { name };
  // Read the file first: a bad file shows its error before any choice, and the choices can
  // say what the file holds (#52)
  let parsed;
  try {
    parsed = parseMyPapersFile(text, { conference });
  } catch (error) {
    importStatus.textContent = `“${file.name}” can't be imported: ${error.message}`;
    return;
  }
  // v3 (another device's file or a backup): summary, clashes, Apply, Undo; v2 and older below
  if (parsed.version === 3) {
    const sessions = await sessionsFile.json().catch(() => []);
    const transfer = renderTransferImport(parsed, { ctx: syncCtx, papers, sessions, fileName: file.name, tz, onChange: () => importHistory.refresh({ showUndo: false }), onDone: () => (importStatus.replaceChildren(), importHistory.refresh()) });
    if (transfer) return importStatus.replaceChildren(transfer);
  }
  const watchesOf = (n) => (n ? ` and ${n} ${n === 1 ? "watch" : "watches"}` : "");
  const run = (replace) => {
    const before = followedStore.value.length;
    // Rules are added, never removed; the file's exceptions apply only on Replace (on Merge they
    // could hide papers you have here) (#49)
    const undoList = followedStore.importJSON(JSON.stringify(parsed.followed), { replace });
    const rulesResult = applyRules(store, rulesStore, parsed.rules, replace ? parsed.exceptions : []);
    // Notes (#152) are always merged, even on Replace: a different note on both sides keeps both
    const notesResult = notesStore.merge(parsed.notes);
    // Ratings (#203) are merged the same way; a rating you already have wins
    const ratingsResult = ratingsStore.merge(parsed.ratings);
    const dislikedResult = dislikedStore.merge(parsed.disliked);
    const attendedResult = attendedStore.merge(parsed.attended);
    const undo = () => (undoList(), rulesResult.undo(), notesResult.undo(), ratingsResult.undo(), dislikedResult.undo(), attendedResult.undo());
    importStatus.textContent = (replace
      ? `Replaced your list with ${followedStore.value.length} papers${watchesOf(rulesResult.added)}.`
      : `Added ${followedStore.value.length - before} papers${watchesOf(rulesResult.added)} (${store.value.length} total in My Papers).`) + importedNotesText(notesResult) + importedRatingsText(ratingsResult.added) + importedDislikedText(dislikedResult.added) + importedAttendedText(attendedResult.added);
    if (replace) showToast("Replaced your list from the file", { actionLabel: "Undo", onAction: undo, focusAction: true });
  };
  const merge = html`<button>Merge into my list</button>`;
  const replace = html`<button>Replace my list</button>`;
  const noteCount = Object.keys(parsed.notes).length;
  const ratingCount = Object.keys(parsed.ratings).length;
  const attendedCount = Object.values(parsed.attended).filter((e) => !e.off).length;
  const dislikedCount = Object.keys(parsed.disliked).length;
  const contents = `${parsed.followed.length} papers${watchesOf(parsed.rules.length)}${noteCount ? `, ${notesCount(noteCount)}` : ""}${ratingCount ? `, ${ratingCount} ${ratingCount === 1 ? "rating" : "ratings"}` : ""}${dislikedCount ? `, ${dislikedCount} not for me` : ""}${attendedCount ? `, ${attendedCount} attended` : ""}`;
  const choices = () => importStatus.replaceChildren(`Import “${file.name}” (${contents}): `, merge, " ", replace);
  merge.onclick = () => run(false);
  // Inline confirm before replacing (no native dialog)
  replace.onclick = () => {
    const yes = html`<button>Yes, replace</button>`;
    const cancel = html`<button>Cancel</button>`;
    yes.onclick = () => run(true);
    cancel.onclick = () => (choices(), replace.focus());
    importStatus.replaceChildren(`Replace your ${followedStore.value.length} papers with the ${parsed.followed.length} in “${file.name}”? `, yes, " ", cancel);
    yes.focus();
  };
  choices();
};
importInput.querySelector("input").onchange = async (event) => {
  const file = event.target.files[0];
  event.target.value = "";
  if (file) importText(await file.text(), file.name);
};
const sendToDevice = renderSendToDevice({ payload: exportText, fileName: `${conference.id}-my-papers.json`, title: conference.name, download: downloadFile, onPaste: importText, onSent: recordExport });
document.querySelector(".mp-tools")?.append(sendToDevice);
// A file dropped elsewhere on the page must not make the browser open it (and leave the page)
invalidation.then(enableFileDrop(document.querySelector(".mp-tools"), importText, { doc: document, onStray: () => ((importStatus.textContent = "Drop the file on the My Papers data area."), importStatus.scrollIntoView?.({ block: "nearest" })) }));
```


<div class="mp-schedule">

```js
// Removing shows Undo, which restores exactly what was removed (#5)
const unfollow = (id) => {
  const undo = store.remove([id]);
  showToast("Removed from My Papers", { actionLabel: "Undo", onAction: undo });
};
if (viewMode === "Now / Next") {
  display(
    current
      ? renderNowNext(current, { tz, empty: !items.length })
      : html`<p class="muted">The conference is not in session right now. Here is your itinerary.</p>`,
  );
}
// "over" shows the itinerary under its message for reference
if (viewMode === "Itinerary" || !current || current.status === "over") {
  display(renderItinerary(schedule, { tz, onUnfollow: unfollow, onDetails: (p) => openPaper(p), detailsHref: (p) => paperRoute.href(p.shortId ?? p.id), now, state: itineraryState }));
}
```

${missing.length ? html`<details class="missing" open><summary>${missing.length} of your papers are no longer in the program</summary><ul>${missing.map((m) => html`<li><code>${m.id}</code> — ${m.reason} <button onclick=${() => store.remove([m.id])}>Remove</button></li>`)}</ul></details>` : ""}

</div>

<div class="mp-watching">${watchingSection}</div>

<div class="mp-recommended">

## Recommended papers

${recommendedSection}

</div>
<div class="mp-list">

## All my papers

<div class="my-papers-tools">${searchInput} ${sortInput}</div>
<div class="review-tools-row">${reviewFacetsInput}<div class="review-group">${groupInput}</div></div>
<p class="review-count muted">${reviewCountLine}</p>

```js
// Inputs live in a cell that doesn't depend on the list, so (un)following keeps them
const searchInput = Inputs.text({ placeholder: "Search your papers" });
const search = Generators.input(searchInput);
const sortInput = Inputs.select(
  new Map([
    ["Time", "start"],
    ["Room", "room"],
    ["Added on", "addedOn"],
    ["Title", "title"],
    ["Reason", "reason"],
  ]),
  { label: "Sort by" },
);
const sortBy = Generators.input(sortInput);
```

```js
// Review tools (Stage E): the Explore facet strip (List, Rating, Attended, Day, …) and Group by.
// The picks live here, in a cell that doesn't depend on your list, so they survive it changing.
// The List facet is remembered on this device; a link from Live (#review=rating|attended) shows
// everything and groups, once (the hash is then dropped, so it doesn't come back).
const reviewKey = `papersNavigator:${conference.id}:reviewInclude`;
const reviewLink = /(?:^|[#&])review=(rating|attended)/.exec(location.hash)?.[1];
if (reviewLink) history.replaceState(history.state, "", location.href.replace(/#.*$/, ""));
const savedList = (() => {
  try {
    return JSON.parse(localStorage.getItem(reviewKey) ?? "null");
  } catch {
    return null;
  }
})();
// `closed`: groups you collapsed, per Group by, so redraws (e.g. after rating) keep them closed
const reviewState = { value: { list: reviewLink ? ["mine", "rated", "disliked"] : listFromStorage(savedList) }, closed: new Map() };
const groupInput = Inputs.select(
  new Map([["None", "none"], ["Day", "day"], ["Reason", "reason"], ["Topic", "topic"], ["Rating", "rating"], ["Attended", "attended"], ["Type", "type"], ["Session", "session"], ["Award", "award"]]),
  { label: "Group by", value: reviewLink ?? "none" },
);
const groupBy = Generators.input(groupInput);
```

```js
// The strip over your list plus, when Show is "All", rated/attended and 👎 papers outside it;
// rebuilt when they change, starting from the current picks (reviewState)
const ctx = { ratings: ratingsState, disliked: dislikedState, attended: attendedState, rules: rulesState.rules };
const universe = reviewRows({ items: shownItems, papers, ...ctx, include: reasonChoice.key === "all" ? { ratedOrAttended: true, disliked: true } : {} });
const reviewFacetsList = reviewFacets(ctx);
const reviewFacetsInput = facetStrip(universe, {
  facets: reviewFacetsList,
  value: reviewState.value,
  defaultValue: REVIEW_DEFAULT,
  header: "Among the papers listed",
  sheetLabel: "Filter",
  phoneQuery: PHONE_QUERY,
});
reviewFacetsInput.addEventListener("input", () => {
  reviewState.value = reviewFacetsInput.value;
  try {
    localStorage.setItem(reviewKey, JSON.stringify(reviewFacetsInput.value.list ?? ["mine"]));
  } catch {
    // a view setting: fine to lose
  }
});
const reviewFilter = Generators.input(reviewFacetsInput);
```

```js
const terms = search.toLowerCase().split(/\s+/).filter(Boolean);
// Also your note (#152); read from the store so typing a note doesn't redraw the list
const text = (p) =>
  [p.title, p.authorNames, p.affiliations, p.reason, p.sessionName, p.room, notesStore.get(p.id)].join(" ").toLowerCase();
const searched = facetFilter(universe, reviewFacetsList, reviewFilter).filter((p) => terms.every((term) => text(p).includes(term)));
const key = (p) => (sortBy === "start" ? (p.start ?? p.sessionStart ?? "~") : (p[sortBy] ?? "~"));
const sorted = [...searched].sort((a, b) => d3.ascending(key(a), key(b)));
const outside = sorted.filter((p) => p.notInMine).length;
reviewCountLine.textContent = `${sorted.length - outside} in My Papers${outside ? ` · +${outside} not in My Papers` : ""}`;
display(
  renderReviewList(groupRows(sorted, groupBy, ctx), {
    closed: reviewState.closed.get(groupBy) ?? new Set(),
    onFold: (key, open) => {
      const closed = reviewState.closed.get(groupBy) ?? new Set();
      if (open) closed.delete(key);
      else closed.add(key);
      reviewState.closed.set(groupBy, closed);
    },
    tz,
    tzLabel,
    authorHref: authorUrl,
    detailsHref: (p) => paperRoute.href(p.shortId ?? p.id),
    onOpen: (p) => openPaper(p),
    inMyPapers: (id) => store.value.some((d) => d.id === id),
    onToggle: (p) => {
      if (store.value.some((d) => d.id === p.id)) unfollow(p.id);
      else {
        const undo = addWithUndo(store, [p], "★ Added by hand");
        showToast("Added to My Papers", { actionLabel: "Undo", onAction: undo });
      }
    },
  }),
);
```

</div>
</div>
<div class="mp-side"></div>
</div>

```js
// Desktop (≥ 1024px): list tools, Watching and Recommended in a side column (#110)
invalidation.then(arrangeMyPapers(document.querySelector(".my-papers-layout")));
// One column (< 1024px): Watching and Recommended fold under their headings (#160); style.css
// has a fold rule per name (#162)
invalidation.then(
  collapsibleSections(document.querySelector(".my-papers-layout"), {
    sections: [
      { name: "watching", count: (el) => el.querySelectorAll(".watching-rule").length, unit: ["watch", "watches"] },
      // no count: nearly every paper gets ranked (Show more pages through them), so it says nothing
      { name: "recommended" },
    ],
  }),
);
// Notes (#152): the list shows each note; the itinerary marks papers with one ("📝 Note")
invalidation.then(bindNoteMarkers(document.querySelector(".mp-list"), notesStore, { text: true }));
invalidation.then(bindNoteMarkers(document.querySelector(".mp-schedule"), notesStore));
// Ratings (#203): "★4" on rated rows
invalidation.then(bindRatingMarkers(document.querySelector(".mp-list"), ratingsStore, { disliked: dislikedStore, attended: attendedStore }));
invalidation.then(bindRatingMarkers(document.querySelector(".mp-schedule"), ratingsStore, { disliked: dislikedStore, attended: attendedStore }));
```

```js
// "New since your last visit": papers a watch rule picked up after a program update (#7)
const newCount = items.filter((d) => d.new).length;
const newNotice = newCount
  ? (() => {
      const seen = html`<button class="btn-text">Mark as seen</button>`;
      seen.onclick = () => store.markSeen();
      return html`<p class="new-notice"><span class="new-badge">New</span> ${newCount} ${newCount === 1 ? "paper" : "papers"} joined My Papers through your watch rules since your last visit. ${seen}</p>`;
    })()
  : html`<span></span>`;
```

```js
// Watching (#7): manage friends and institutions whose papers stay in My Papers
const watchingSection = renderWatching(
  {
    rules: rulesState.rules,
    countFor: (id) => items.filter((d) => d.ruleIds?.includes(id)).length,
    removableFor: (id) => ruleOnlyCount(items, id),
    // Where each rule's papers fall in the program (US11.2), in the conference timezone
    summaryFor: (id) => scheduleSummary(items.filter((d) => d.ruleIds?.includes(id)), tz),
    // A research topic from a share link has no cached matches until the model evaluates it
    noteFor: (rule) =>
      rule.type !== "topic" || rule.evaluatedOn
        ? null
        : topicStatus === "save-data"
          ? "Matches not computed yet: data saver is on. Open Explore to compute them."
          : topicStatus === "error"
            ? "Matches not computed yet: the language model didn't load."
            : "Finding matching papers…",
    names: {
      author: facetValues(papers, "authors").map((d) => d.value),
      affiliation: facetValues(papers, "affiliations").map((d) => d.value),
    },
  },
  {
    onAdd: (rule) => {
      if (rulesStore.has(normalizeRule(rule)?.id)) return showToast(`Already watching ${rule.value}`);
      const saved = store.watch(rule);
      const n = store.value.filter((d) => d.ruleIds.includes(saved.id)).length;
      const message = n
        ? `Watching ${rule.value} · ${n} ${n === 1 ? "paper" : "papers"} in My Papers`
        : `Watching ${rule.value} · no papers match yet (check the spelling; new ones will appear if the program changes)`;
      showToast(message, { actionLabel: "Undo", onAction: () => store.unwatch([saved.id]) });
    },
    onRemove: (id, { keepPapers }) => {
      // Undo puts the same rule back; with keepPapers it also drops the copies kept by hand
      const rule = rulesStore.value.rules.find((r) => r.id === id);
      const kept = keepPapers ? store.value.filter((d) => !d.manual && d.ruleIds.includes(id)).map((d) => d.id) : [];
      store.unwatch([id], { keepPapers });
      showToast(keepPapers ? "Stopped watching; its papers stay in My Papers" : "Stopped watching and removed its papers", {
        actionLabel: "Undo",
        onAction: () => {
          if (kept.length) followedStore.remove(kept);
          if (rule) rulesStore.add(rule);
        },
      });
    },
  },
);
```

```js
// After a Replace, the previous list stays in a backup: offer to bring it back once the Undo
// toast is gone (#52)
followed;
// (also after Clear, with the watches it changed, #164); nothing to offer when restoring
// would change nothing
const previousCount = store.backupCount();
const restoreButton = previousCount
  ? (() => {
      const button = html`<button class="btn-text">Restore previous list (${previousCount})</button>`;
      button.onclick = () => {
        const undo = store.restoreBackup();
        showToast(`Restored your previous list of ${previousCount} papers`, { actionLabel: "Undo", onAction: undo, focusAction: true });
      };
      return button;
    })()
  : html`<span></span>`;
```

```js
// Clear My Papers (#164): asks inline (papers only, or papers and the watches), then clears;
// notes stay. Undo, or "Restore previous list" once the toast is gone, brings it all back
const clearState = { focusAfterUndo: false };
const inProgram = () => resolveFollowed(store.value, papers).items.length;
const clearControl = clearMyPapers({
  count: inProgram,
  watches: () => rulesStore.value.rules.length,
  emptyFocus: () => document.querySelector(".mp-tools button"),
  onClear: ({ stopWatches }) => {
    const count = inProgram();
    const n = `${count} ${count === 1 ? "paper" : "papers"}`;
    const w = rulesStore.value.rules.length;
    const undo = store.clear({ stopWatches });
    const message = stopWatches ? `Removed ${n} and stopped ${w} ${w === 1 ? "watch" : "watches"}` : `Removed ${n} from My Papers`;
    showToast(message, { actionLabel: "Undo", onAction: () => ((clearState.focusAfterUndo = true), undo()), focusAction: true });
  },
});
```

```js
followed;
clearControl.update();
// After Undo the toast's button is gone: focus goes back to Clear My Papers
if (clearState.focusAfterUndo) (clearState.focusAfterUndo = false), clearControl.focusButton();
```

```js
// My research topics (#27): their abstracts leave the browser only through Export, so say so
// (its own cell: follows the rules without rebuilding the Share/Export buttons)
const exportNoteText = exportNote(rulesState.rules, notesState, ratingsState, attendedState) ? html` <span class="muted export-note">${exportNote(rulesState.rules, notesState, ratingsState, attendedState)}</span>` : "";
```

```js
// Paper details (#70): the same panel and ?paper=<shortId> URL as on Explore. Related papers
// need the embeddings, loaded only now (they show "unavailable" if that fails offline)
const paperRoute = createPaperRoute({ resolveId: (key) => papers.find((p) => p.shortId === key || p.id === key)?.id });
invalidation.then(() => paperRoute.stop());
const paperParam = Generators.input(paperRoute);
const openPaper = (p) => paperRoute.open(p.shortId ?? p.id);
```

```js
const paperDetail = paperPanel(paperParam, {
  papers,
  tz,
  tzLabel,
  store,
  route: paperRoute,
  related: (paper) => loadMatrix().then((matrix) => relatedPapers(paper.id, matrix, papers)),
  notes: notesStore,
  ratings: ratingsStore,
  disliked: dislikedStore,
  attended: attendedStore,
});
invalidation.then(paperDetail.dispose);
```

```js
// ✨ Recommended rows: hover or keyboard focus shows that paper on the open details' mini-map (#101)
const recommendedRowId = (target) => target?.closest?.(".recommended-paper")?.dataset.paperId ?? null;
const showRecommended = (event) => paperDetail.highlight(recommendedRowId(event.target));
const leaveRecommended = (event) => paperDetail.highlight(recommendedRowId(event.relatedTarget));
recommendedSection.addEventListener("pointerover", showRecommended);
recommendedSection.addEventListener("pointerleave", leaveRecommended);
recommendedSection.addEventListener("focusin", showRecommended);
recommendedSection.addEventListener("focusout", leaveRecommended);
invalidation.then(() => {
  recommendedSection.removeEventListener("pointerover", showRecommended);
  recommendedSection.removeEventListener("pointerleave", leaveRecommended);
  recommendedSection.removeEventListener("focusin", showRecommended);
  recommendedSection.removeEventListener("focusout", leaveRecommended);
});
```

```js
followed;
paperDetail.update?.();
```

```js
// Recommended papers (#26): the embeddings load after first paint (never before), then papers
// like yours are ranked against My Papers; dismissals stay on this device
const dismissedStore = createDismissedStore(conference.id);
const dismissed = Generators.input(dismissedStore);
const recommendState = { shown: 10, focus: null, key: null, retry: null };
// Created once: the cell below redraws it only when the recommendations change (`now` ticks)
const recommendedSection = html`<div></div>`;
const recommendMatrix = Generators.observe((notify) => {
  // Also "Try again" after a failed load (offline): lazyLoader retries a failed load
  const load = () => {
    notify({ status: "loading" });
    loadMatrix().then(
      (matrix) => notify({ status: "ready", matrix }),
      () => notify({ status: "error" }),
    );
  };
  recommendState.retry = load;
  afterFirstPaint(load);
});
```

```js
// Only the current program: papers no longer in it neither get recommended nor recommend, and
// papers already over aren't recommended
const recommendations = !items.length
  ? { status: "empty" }
  : recommendMatrix.status !== "ready"
    ? recommendMatrix
    : (() => {
        // Your verdicts shape them (UX review): no 👎 papers, and "✨ Like" never a paper you rated under 3★
        const { seeds, exclude } = recommendationInputs({ myIds: items.map((d) => d.id), ratings: ratingsState, disliked: dislikedState, dismissed });
        return { status: "ready", recs: recommendPapers(seeds, recommendMatrix.matrix, papers, { exclude, now }) };
      })();
const drawRecommended = () => {
  recommendedSection.replaceChildren(
    renderRecommended(recommendations, {
      detailsHref: (p) => paperRoute.href(p.shortId ?? p.id),
      tz,
      tzLabel,
      shown: recommendState.shown,
      onShowMore: (n) => {
        recommendState.shown = n;
        drawRecommended();
      },
      onOpen: (p) => openPaper(p),
      onRetry: () => recommendState.retry?.(),
      onAdd: (p) => {
        recommendState.focus = recommendations.recs.indexOf(p);
        const undo = addWithUndo(store, [p], recommendReason(p.because));
        showToast("Added to My Papers", { actionLabel: "Undo", onAction: undo });
      },
      onDismiss: (p) => {
        recommendState.focus = recommendations.recs.indexOf(p);
        const undo = dismissedStore.dismiss(p.id);
        showToast("Dismissed from recommendations", { actionLabel: "Undo", onAction: undo });
      },
    }),
  );
};
const recommendKey = `${recommendations.status}:${(recommendations.recs ?? []).map((p) => p.id).join()}`;
if (recommendKey !== recommendState.key) {
  recommendState.key = recommendKey;
  drawRecommended();
}
// After Add or Dismiss the row is gone: keep the keyboard on the row that took its place
if (recommendState.focus != null) {
  const index = recommendState.focus;
  recommendState.focus = null;
  // once Framework has put the new section on the page
  requestAnimationFrame(() => {
    const rows = recommendedSection.querySelectorAll(".recommended-paper");
    rows[Math.min(index, rows.length - 1)]?.querySelector(".follow-toggle")?.focus();
  });
}
```

```js
// Your data stays in this browser (Stage E): the standing note, a backup nudge when it's time,
// and a banner if the browser stops saving. Refreshed when your data changes.
const dataSafetyBox = html`<div class="data-safety"></div>`;
const storageAlert = storageBanner({ onExport: () => exportNow() });
invalidation.then(() => storageAlert.dispose());
dataSafetyBox.refresh = () => {
  const nudge = backupDue({ conferenceId: conference.id, total: dataCount(), lastDay: conference.days?.at(-1), tz });
  dataSafetyBox.replaceChildren(
    storageAlert,
    dataNote({
      onExport: () => exportNow(),
      nudge,
      ios: isIosSafariTab(),
      onDismiss: () => dismissBackup(conference.id),
    }),
  );
};
```

```js
// Refresh the note when your data changes or you export; ask the browser to keep the data
ratingsState, notesState, attendedState, dislikedState;
dataSafetyBox.refresh();
addEventListener("papersnavigator:exported", dataSafetyBox.refresh);
invalidation.then(() => removeEventListener("papersnavigator:exported", dataSafetyBox.refresh));
if (dataCount() || items.length) requestPersistence();
```

```js
// "Open My Papers to export" from other pages lands here (#export): show the Export button
if (location.hash === "#export") {
  exportButton.scrollIntoView({ block: "center" });
  exportButton.classList.add("is-highlighted");
  exportButton.focus();
}
```

