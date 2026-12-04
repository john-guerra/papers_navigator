"""Turn a SIGCHI program (the JSON behind programs.sigchi.org, scheme 7) into the normalized
papers format (spec §5.2) and the sessions list the Live page reads.

Usage: python -m pipeline.fetch_sigchi --conference chi2026 [--file PATH]
"""

import argparse
import json
import re
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urlparse

from pipeline.changes import diff_papers, format_changes
from pipeline.fetch_ieeevis import ROOT, _read_previous, assign_short_ids, fetch_cached, write_atomic
from pipeline.normalize import normalize_record

AWARDS = {"BEST_PAPER": "Best paper", "HONORABLE_MENTION": "Honorable mention"}
LINK_LABELS = {"doi": "ACM DL", "Presentation Video": "Presentation video"}


def _iso(ms: int | None) -> str | None:
    return None if ms is None else datetime.fromtimestamp(ms / 1000, timezone.utc).isoformat()


def _slug(name: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")


def _award(value: str | None) -> str | None:
    if not value:
        return None
    return AWARDS.get(value, value.replace("_", " ").capitalize())


def _person_name(person: dict) -> str:
    parts = (person.get(k) or "" for k in ("firstName", "middleInitial", "lastName"))
    return " ".join(p.strip() for p in parts if p.strip())


class _Program:
    """Lookups over one program file."""

    def __init__(self, program: dict, sigchi: dict):
        self.sigchi = sigchi
        self.types = {t["id"]: t for t in program.get("contentTypes", [])}
        self.rooms = {r["id"]: r["name"] for r in program.get("rooms", [])}
        self.slots = {s["id"]: s for s in program.get("timeSlots", [])}
        self.people = {p["id"]: p for p in program.get("people", [])}
        self.sessions = {s["id"]: s for s in program.get("sessions", [])}
        self.events = {e["id"]: e for e in program.get("events", [])}
        self.contents = {c["id"]: c for c in program.get("contents", [])}
        self._warned: set[str] = set()

    def type_name(self, type_id) -> str:
        return (self.types.get(type_id) or {}).get("name") or "Unknown"

    def type_slug(self, type_id) -> str:
        name = self.type_name(type_id)
        slug = self.sigchi.get("types", {}).get(name)
        if slug:
            return slug
        if name not in self._warned:
            self._warned.add(name)
            print(f"⚠️  content type {name!r} is not in config sigchi.types; using {_slug(name)!r}")
        return _slug(name)

    def duration_min(self, content: dict) -> int:
        override = content.get("durationOverride")
        if override is not None:
            return override
        return (self.types.get(content["typeId"]) or {}).get("duration") or 0

    def slot(self, session: dict) -> dict | None:
        return self.slots.get(session.get("timeSlotId"))

    def talk_times(self, session: dict, content_id) -> tuple[str | None, str | None]:
        """Nominal start/end of one talk: the slot start plus the lengths of the talks before it,
        capped at the slot end; (None, None) when it doesn't fit or the session has no slot."""
        slot = self.slot(session)
        if not slot:
            return None, None
        start = slot["startDate"]
        for cid in session.get("contentIds", []):
            content = self.contents.get(cid)
            if content is None:
                continue
            end = start + self.duration_min(content) * 60_000
            if cid == content_id:
                if start >= slot["endDate"]:
                    return None, None
                return _iso(start), _iso(min(end, slot["endDate"]))
            start = end
        return None, None


def _earliest_session(p: _Program, content: dict) -> dict | None:
    sessions = [p.sessions[s] for s in content.get("sessionIds", []) if s in p.sessions]
    if not sessions:
        return None
    # Sessions without a slot sort last
    return min(sessions, key=lambda s: (p.slot(s) or {}).get("startDate", float("inf")))


def _web_url(url) -> bool:
    return isinstance(url, str) and urlparse(url).scheme in ("http", "https")


def _links(content: dict) -> list[dict]:
    """The DOI and video links; only http(s), since the site puts them in hrefs."""
    addons = content.get("addons") or {}
    return [
        {"label": label, "url": addons[key]["url"]}
        for key, label in LINK_LABELS.items()
        if _web_url((addons.get(key) or {}).get("url"))
    ]


def _authors(p: _Program, content: dict) -> list[dict]:
    authors = []
    for author in content.get("authors", []):
        person = p.people.get(author.get("personId")) or {}
        affiliations = author.get("affiliations") or []
        institution = (affiliations[0].get("institution") or "").strip() if affiliations else ""
        authors.append({"name": _person_name(person), "affiliation": institution or None})
    return authors


def _placement(p: _Program, content: dict) -> dict:
    """Session fields and talk times for one item."""
    session = _earliest_session(p, content)
    if session:
        slot = p.slot(session) or {}
        timed = p.type_name(content["typeId"]) in p.sigchi.get("timedTypes", [])
        start, end = p.talk_times(session, content["id"]) if timed else (None, None)
        return {
            "sessionId": str(session["id"]),
            "sessionName": session.get("name"),
            "room": p.rooms.get(session.get("roomId")),
            "sessionStart": _iso(slot.get("startDate")),
            "sessionEnd": _iso(slot.get("endDate")),
            "start": start,
            "end": end,
        }
    event = next((p.events[e] for e in content.get("eventIds", []) if e in p.events), None)
    if event:
        # "Video Presentations": a marker with start == end, not a time slot → unscheduled
        return {
            "sessionId": f"event-{event['id']}",
            "sessionName": event.get("name"),
            "room": p.rooms.get(event.get("roomId")),
        }
    return {}


def build_papers(program: dict, sigchi: dict) -> list[dict]:
    """One normalized record per program content, in program order."""
    p = _Program(program, sigchi)
    contents = program.get("contents", [])
    short_ids = assign_short_ids([str(c["id"]) for c in contents])
    records = []
    for content in contents:
        cid = str(content["id"])
        records.append(
            normalize_record(
                {
                    "id": cid,
                    "shortId": short_ids[cid],
                    "type": p.type_slug(content["typeId"]),
                    "typeLabel": p.type_name(content["typeId"]),
                    "title": content.get("title"),
                    "abstract": content.get("abstract") or None,
                    "authors": _authors(p, content),
                    # The program's tags ("keynote", "awards") aren't keywords; CHI has none
                    "keywords": [],
                    "url": sigchi["contentUrl"].format(id=cid),
                    "links": _links(content),
                    "award": _award(content.get("award")),
                    **_placement(p, content),
                }
            )
        )
    return records


def build_sessions(program: dict, sigchi: dict) -> list[dict]:
    """Every program session and event, for the Live page (same shape as fetch_sessions.py)."""
    p = _Program(program, sigchi)
    sessions = []
    for session in program.get("sessions", []):
        slot = p.slot(session) or {}
        sessions.append(
            {
                "sessionId": str(session["id"]),
                "type": p.type_slug(session.get("typeId")),
                "typeLabel": p.type_name(session.get("typeId")),
                "title": session.get("name"),
                "room": p.rooms.get(session.get("roomId")),
                "start": _iso(slot.get("startDate")),
                "end": _iso(slot.get("endDate")),
                "url": sigchi["sessionUrl"].format(id=session["id"]),
                "paperIds": [str(c) for c in session.get("contentIds", [])],
            }
        )
    for event in program.get("events", []):
        sessions.append(
            {
                "sessionId": f"event-{event['id']}",
                "type": p.type_slug(event.get("typeId")),
                "typeLabel": p.type_name(event.get("typeId")),
                "title": event.get("name"),
                "room": p.rooms.get(event.get("roomId")),
                "start": _iso(event.get("startDate")),
                "end": _iso(event.get("endDate")),
                "url": None,
                "paperIds": [str(c) for c in event.get("contentIds", [])],
            }
        )
    return sessions


def run(conference_id: str, file: Path | None = None, root: Path = ROOT) -> dict:
    """Write data/papers.raw.json and data/sessions.json from the program (downloaded from
    config sigchi.programUrl, or read from `file`). Returns the change report (also printed)."""
    conf_dir = Path(root) / "conferences" / conference_id
    config = json.loads((conf_dir / "config.json").read_text())
    sigchi = config["sigchi"]
    if file:
        text = Path(file).read_text(encoding="utf-8")
    else:
        cache_dir = Path(root) / "pipeline" / "cache" / conference_id
        text = fetch_cached(sigchi["programUrl"], cache_dir, refresh=True, name="program.json")
    program = json.loads(text)
    info = program.get("publicationInfo") or {}
    print(f"program version {info.get('version')}, published {info.get('publicationDate')}")

    papers = build_papers(program, sigchi)
    sessions = build_sessions(program, sigchi)
    data_dir = conf_dir / "data"
    data_dir.mkdir(parents=True, exist_ok=True)
    out = data_dir / "papers.raw.json"
    previous = _read_previous(out)
    write_atomic(out, json.dumps(papers, ensure_ascii=False, indent=1))
    write_atomic(data_dir / "sessions.json", json.dumps(sessions, ensure_ascii=False, indent=1))
    print(f"wrote {len(papers)} papers to {out} and {len(sessions)} sessions")
    changes = diff_papers(previous, papers)
    print("No previous papers.raw.json to compare." if previous is None else format_changes(changes))
    return changes


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--conference", default="chi2026")
    parser.add_argument("--file", type=Path, help="a downloaded program JSON instead of config sigchi.programUrl")
    args = parser.parse_args()
    run(args.conference, file=args.file)
