const unique = (values) => [
  ...new Set(values.filter((v) => v != null && v !== "")),
];

/** Values of each facet for one paper (deduplicated within the paper). */
const ACCESSORS = {
  type: (p) => unique([p.type]),
  authors: (p) => unique((p.authors ?? []).map((a) => a.name)),
  affiliations: (p) => unique((p.authors ?? []).map((a) => a.affiliation)),
  keywords: (p) => unique(p.keywords ?? []),
  sessionName: (p) => unique([p.sessionName]),
  // Topic cluster label (pipeline/clusters.py); noise papers have none
  clusterLabel: (p) => unique([p.clusterLabel]),
  // "YYYY-MM-DD" in the conference timezone and the award group, both from paperMeta.js (#199)
  day: (p) => unique([p.day]),
  awardTier: (p) => unique([p.awardTier]),
};

/** Filter option name → facet key. */
const FILTER_FACETS = {
  types: "type",
  authors: "authors",
  affiliations: "affiliations",
  keywords: "keywords",
  sessions: "sessionName",
  topics: "clusterLabel",
  days: "day",
  awards: "awardTier",
};

/** paper → its values for a filter option name (e.g. "authors"), as applyFilters matches them. */
export function filterAccessor(name) {
  return ACCESSORS[FILTER_FACETS[name]];
}

/** Whether any paper has a value for a filter option (e.g. "keywords"): CHI has no keywords. */
export function hasFacetValues(papers, name) {
  const values = filterAccessor(name);
  return papers.some((paper) => values(paper).length > 0);
}

const FACET_NAMES = [
  "types",
  "authors",
  "affiliations",
  "keywords",
  "sessions",
  "topics",
  "days",
  "awards",
];

/** The facet strip's selection with a list for every facet: a facet a conference doesn't show
 * (CHI has no Keyword facet) is missing from it, and would be undefined. */
export function selectedFacets(selection = {}) {
  return Object.fromEntries(
    FACET_NAMES.map((name) => [name, selection?.[name] ?? []]),
  );
}

export function facetValues(papers, key) {
  const counts = new Map();
  for (const paper of papers) {
    for (const value of ACCESSORS[key](paper))
      counts.set(value, (counts.get(value) ?? 0) + 1);
  }
  return [...counts]
    .map(([value, count]) => ({ value, count }))
    .sort(
      (a, b) =>
        b.count - a.count || String(a.value).localeCompare(String(b.value)),
    );
}

/** AND across facets, OR within a facet; empty or missing facets don't filter. */
export function applyFilters(papers, filters = {}) {
  const active = Object.entries(FILTER_FACETS)
    .filter(([name]) => filters[name]?.length)
    .map(([name, key]) => [new Set(filters[name]), ACCESSORS[key]]);
  return papers.filter((paper) =>
    active.every(([selected, accessor]) =>
      accessor(paper).some((v) => selected.has(v)),
    ),
  );
}

/** type → display name: its label if all papers of that type share one, else overrides[type] ?? type. */
export function typeNames(papers, overrides = {}) {
  const labels = new Map();
  for (const { type, typeLabel } of papers) {
    if (!labels.has(type)) labels.set(type, new Set());
    labels.get(type).add(typeLabel ?? type);
  }
  return new Map(
    [...labels].map(([type, set]) => [
      type,
      set.size === 1 ? [...set][0] : (overrides[type] ?? type),
    ]),
  );
}
