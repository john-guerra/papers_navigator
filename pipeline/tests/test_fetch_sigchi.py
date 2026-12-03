import json
from pathlib import Path

import pytest

from pipeline import normalize
from pipeline.fetch_sigchi import build_papers, build_sessions, run

FIXTURES = Path(__file__).parent / "fixtures"

SIGCHI = {
    "contentUrl": "https://programs.sigchi.org/chi/2026/program/content/{id}",
    "sessionUrl": "https://programs.sigchi.org/chi/2026/program/session/{id}",
    "timedTypes": ["Paper", "Journals"],
    "types": {
        "Paper": "paper",
        "Journals": "journal",
        "Posters": "poster",
        "Workshop": "workshop",
        "Plenary and Keynote": "plenary",
        "Event": "event",
    },
}


@pytest.fixture(scope="module")
def program():
    return json.loads((FIXTURES / "sigchi_program.json").read_text())


@pytest.fixture(scope="module")
def papers(program):
    return build_papers(program, SIGCHI)


def by_id(papers):
    return {p["id"]: p for p in papers}


def test_records_are_normalized_in_program_order(papers):
    assert [p["id"] for p in papers] == [str(i) for i in range(300, 311)]
    assert all(set(p) == set(normalize.FIELDS) for p in papers)


def test_paper_fields(papers):
    p = by_id(papers)["300"]
    assert p["type"] == "paper" and p["typeLabel"] == "Paper"
    assert p["authors"] == [
        {"name": "Ann Lee", "affiliation": "Inst A"},
        {"name": "Bo Q Chen", "affiliation": None},
    ]
    assert p["award"] == "Best paper"
    assert p["keywords"] == []
    assert p["url"] == "https://programs.sigchi.org/chi/2026/program/content/300"
    assert p["links"] == [
        {"label": "ACM DL", "url": "https://doi.org/10.1145/1.300"},
        {"label": "Presentation video", "url": "https://youtu.be/x"},
    ]
    assert (p["sessionId"], p["sessionName"], p["room"]) == ("200", "AI and You", "Room 111")
    assert (p["sessionStart"], p["sessionEnd"]) == ("2026-04-14T07:00:00+00:00", "2026-04-14T08:30:00+00:00")
    assert by_id(papers)["301"]["award"] == "Honorable mention"
    assert by_id(papers)["302"]["abstract"] is None


def test_talk_times_follow_the_order_in_the_session(papers):
    ps = by_id(papers)
    assert (ps["300"]["start"], ps["300"]["end"]) == ("2026-04-14T07:00:00+00:00", "2026-04-14T07:20:00+00:00")
    assert (ps["301"]["start"], ps["301"]["end"]) == ("2026-04-14T07:20:00+00:00", "2026-04-14T07:32:00+00:00")
    assert (ps["302"]["start"], ps["302"]["end"]) == ("2026-04-14T07:32:00+00:00", "2026-04-14T07:44:00+00:00")


def test_talks_are_capped_at_the_slot_end(papers):
    ps = by_id(papers)
    assert (ps["305"]["start"], ps["305"]["end"]) == ("2026-04-15T07:12:00+00:00", "2026-04-15T07:20:00+00:00")
    assert (ps["306"]["start"], ps["306"]["end"]) == (None, None)


def test_untimed_types_use_the_earliest_session(papers):
    poster = by_id(papers)["303"]
    assert (poster["sessionId"], poster["sessionName"]) == ("202", "Posters A")
    assert (poster["start"], poster["end"]) == (None, None)


def test_session_without_slot(papers):
    w = by_id(papers)["308"]
    assert (w["sessionId"], w["sessionStart"], w["sessionEnd"]) == ("205", None, None)


def test_video_only_items_are_unscheduled(papers):
    v = by_id(papers)["309"]
    assert (v["sessionId"], v["sessionName"], v["room"]) == (
        "event-400",
        "Video Presentations (Papers)",
        "Area 1 + 2 + 3: videos",
    )
    assert (v["sessionStart"], v["sessionEnd"], v["start"], v["end"]) == (None, None, None, None)


def test_program_tags_are_not_keywords(papers):
    assert by_id(papers)["307"]["keywords"] == []


def test_unknown_type_gets_a_slug(program, capsys):
    papers = build_papers(program, SIGCHI)
    assert by_id(papers)["310"]["type"] == "mystery-type"
    assert "Mystery Type" in capsys.readouterr().out


def test_sessions_and_events(program):
    ss = {s["sessionId"]: s for s in build_sessions(program, SIGCHI)}
    assert ss["200"] == {
        "sessionId": "200",
        "type": "paper",
        "typeLabel": "Paper",
        "title": "AI and You",
        "room": "Room 111",
        "start": "2026-04-14T07:00:00+00:00",
        "end": "2026-04-14T08:30:00+00:00",
        "url": "https://programs.sigchi.org/chi/2026/program/session/200",
        "paperIds": ["999", "300", "301", "302", "310"],
    }
    assert (ss["205"]["start"], ss["205"]["end"]) == (None, None)
    assert ss["event-400"]["paperIds"] == ["309"] and ss["event-400"]["url"] is None
    assert ss["event-400"]["start"] == ss["event-400"]["end"] == "2026-04-13T11:15:00+00:00"


def test_run_writes_both_files(tmp_path):
    conf = tmp_path / "conferences" / "testconf"
    (conf / "data").mkdir(parents=True)
    (conf / "config.json").write_text(json.dumps({"id": "testconf", "sigchi": SIGCHI}))
    run("testconf", file=FIXTURES / "sigchi_program.json", root=tmp_path)
    assert len(json.loads((conf / "data" / "papers.raw.json").read_text())) == 11
    assert len(json.loads((conf / "data" / "sessions.json").read_text())) == 7


def test_only_web_links(program):
    bad = json.loads(json.dumps(program))
    bad["contents"][0]["addons"]["Presentation Video"]["url"] = "javascript:alert(1)"
    links = by_id(build_papers(bad, SIGCHI))["300"]["links"]
    assert links == [{"label": "ACM DL", "url": "https://doi.org/10.1145/1.300"}]


def test_run_downloads_the_program_into_program_json(tmp_path, monkeypatch):
    import pipeline.fetch_sigchi as sigchi

    calls = []

    def fake_fetch(url, cache_dir, **kwargs):
        calls.append((url, cache_dir, kwargs))
        return (FIXTURES / "sigchi_program.json").read_text()

    monkeypatch.setattr(sigchi, "fetch_cached", fake_fetch)
    conf = tmp_path / "conferences" / "testconf"
    (conf / "data").mkdir(parents=True)
    (conf / "config.json").write_text(json.dumps({"id": "testconf", "sigchi": {**SIGCHI, "programUrl": "https://example.org/p"}}))
    sigchi.run("testconf", root=tmp_path)
    assert calls == [("https://example.org/p", tmp_path / "pipeline" / "cache" / "testconf", {"refresh": True, "name": "program.json"})]
