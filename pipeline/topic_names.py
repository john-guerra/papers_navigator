"""Topic names: a local LLM (LM Studio) names each topic cluster from its distinctive words and
its most central paper titles, so the map reads "Dementia care" instead of "People dementia,
meet-up" (the c-TF-IDF word list, kept as `autoLabel` and `terms`).

Usage: python -m pipeline.topic_names --conference chi2026 --llm lmstudio
Reads  conferences/<id>/data/{papers.json, clusters.json}
Writes conferences/<id>/data/papers.json (`clusterLabel`), clusters.json (`label`, `autoLabel`)
       and topicNames.json: the committed names, keyed by which papers a topic holds, so
       pipeline.clusters and pipeline.embed reapply them without LM Studio (`apply_stored`).
Config: clusters.labelOverrides {"<word list label>": "<name>"} wins over the model.
"""

import argparse
import hashlib
import json
import re
from pathlib import Path

from pipeline.short_labels import DEFAULTS as LLM_DEFAULTS
from pipeline.short_labels import LMStudioClient, write_atomic

ROOT = Path(__file__).resolve().parent.parent
PROMPT_VERSION = "t1"
SYSTEM_PROMPT = (
    "You name topics at {conference}. A topic is a group of papers on a map of the program. "
    "Given the topic's most distinctive words and its most typical paper titles, reply with "
    "ONLY a 1-3 word name an attendee would recognize, for what these papers share and other "
    "topics don't. Plain words, keep acronyms, no punctuation, no quotes. Never use words that "
    "fit every paper at the conference, like HCI, interaction, users, study or research."
)
# Names that say nothing about one topic at an HCI or visualization conference
EMPTY_NAMES = {"hci", "interaction", "users", "user", "study", "research", "visualization", "design", "topic"}
TITLES = 8


def normalize_name(raw) -> str | None:
    """1–3 words without quotes, labels or trailing punctuation; None if unusable."""
    lines = [line for line in str(raw or "").strip().splitlines() if line.strip()]
    if not lines:
        return None
    text = re.sub(r"^\s*(name|topic|answer)\s*:\s*", "", lines[0], flags=re.I)
    text = re.sub(r"[*_`\"“”‘’«»]", "", text)
    text = re.sub(r"[.,;:!?()\[\]…]+", " ", text)
    words = text.split()
    if not 1 <= len(words) <= 3 or len(" ".join(words)) > 40:
        return None
    if " ".join(words).lower() in EMPTY_NAMES:
        return None
    return " ".join(words)


def topic_key(papers, cluster_id) -> str:
    """Identity of a topic: the ids of its papers (re-clustering the same layout keeps it)."""
    ids = sorted(p["id"] for p in papers if p.get("cluster") == cluster_id)
    return hashlib.sha256("\n".join(ids).encode()).hexdigest()[:16]


def central_titles(papers, cluster_id, k=TITLES) -> list[str]:
    """Titles of the k papers nearest the topic's centre on the map."""
    members = [p for p in papers if p.get("cluster") == cluster_id and p.get("title")]
    if not members:
        return []
    cx = sum(p["x"] for p in members) / len(members)
    cy = sum(p["y"] for p in members) / len(members)
    members.sort(key=lambda p: ((p["x"] - cx) ** 2 + (p["y"] - cy) ** 2, p["id"]))
    return [p["title"] for p in members[:k]]


def user_prompt(terms, titles) -> str:
    return "Distinctive words: " + ", ".join(terms) + "\nTypical papers:\n" + "\n".join(f"- {t}" for t in titles)


def name_topics(papers, info, client=None, store=None, conference="the conference", overrides=None) -> dict:
    """Sets each topic's `label` (and its papers' `clusterLabel`) to an override, a stored name,
    or a new name from `client`; keeps the word list as `autoLabel`. Returns the new store."""
    stored = (store or {}).get("names", {})
    overrides = overrides or {}
    system = SYSTEM_PROMPT.format(conference=conference)
    names, used = {}, set()
    for topic in info:
        auto = topic.get("autoLabel") or topic["label"]
        key = topic_key(papers, topic["id"])
        entry = None
        if auto in overrides:
            entry = {"name": overrides[auto], "source": "manual"}
        elif key in stored and stored[key].get("source") == "llm":
            entry = stored[key]
        elif client is not None:
            name = normalize_name(client.complete(system, user_prompt(topic.get("terms", []), central_titles(papers, topic["id"]))))
            if name:
                entry = {"name": name, "source": "llm"}
        if entry and entry["name"].lower() in used:
            entry = None  # two topics with one name would read as one
        topic["autoLabel"] = auto
        topic["label"] = entry["name"] if entry else auto
        used.add(topic["label"].lower())
        if entry:
            names[key] = {**entry, "autoLabel": auto}
    labels = {t["id"]: t["label"] for t in info}
    for paper in papers:
        if paper.get("cluster") is not None:
            paper["clusterLabel"] = labels.get(paper["cluster"], paper.get("clusterLabel"))
    return {
        "model": getattr(client, "model", None) or (store or {}).get("model"),
        "promptVersion": PROMPT_VERSION,
        "names": names,
    }


def read_store(data_dir: Path) -> dict:
    path = Path(data_dir) / "topicNames.json"
    return json.loads(path.read_text()) if path.exists() else {}


def apply_stored(papers, info, data_dir: Path, config: dict) -> None:
    """Committed names and config overrides, no model: for pipeline.clusters and pipeline.embed."""
    name_topics(
        papers,
        info,
        store=read_store(data_dir),
        overrides=(config.get("clusters") or {}).get("labelOverrides"),
    )


def make_client(llm, config):
    if llm != "lmstudio":
        raise ValueError(f"unknown --llm {llm!r} (only lmstudio)")
    opts = {**LLM_DEFAULTS, **(config.get("shortLabels") or {})}
    client = LMStudioClient(opts["baseUrl"], opts["model"])
    if not client.available():
        print(f"LM Studio not reachable at {opts['baseUrl']} with {opts['model']}: stored names only")
        return None
    return client


def run(conference_id, root=ROOT, llm=None, client=None) -> dict:
    data_dir = Path(root) / "conferences" / conference_id / "data"
    config = json.loads((data_dir.parent / "config.json").read_text())
    if client is None and llm:
        client = make_client(llm, config)
    papers = json.loads((data_dir / "papers.json").read_text())
    info = json.loads((data_dir / "clusters.json").read_text())
    store = name_topics(
        papers,
        info,
        client=client,
        store=read_store(data_dir),
        conference=config.get("name", conference_id),
        overrides=(config.get("clusters") or {}).get("labelOverrides"),
    )
    write_atomic(data_dir / "papers.json", json.dumps(papers, ensure_ascii=False))
    write_atomic(data_dir / "clusters.json", json.dumps(info, ensure_ascii=False))
    write_atomic(data_dir / "topicNames.json", json.dumps(store, indent=1, ensure_ascii=False) + "\n")
    for topic in info:
        print(f"  {topic['id']:>3} n={topic['size']:>3}  {topic['label']:<28} ← {topic['autoLabel']}")
    return store


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--conference", default="ieeevis2026")
    parser.add_argument("--llm", choices=["lmstudio"], default=None)
    args = parser.parse_args()
    run(args.conference, llm=args.llm)
