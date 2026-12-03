import json

import pytest

from pipeline import topic_names as tn


def papers_and_info():
    """Two topics on a small map plus one unclustered paper."""
    papers = [
        {"id": "a1", "title": "Dementia care at home", "x": 0.0, "y": 0.0, "cluster": 0, "clusterLabel": "People dementia, meet-up"},
        {"id": "a2", "title": "Meet-ups for people with dementia", "x": 0.1, "y": 0.0, "cluster": 0, "clusterLabel": "People dementia, meet-up"},
        {"id": "a3", "title": "Caregivers and memory loss", "x": 5.0, "y": 5.0, "cluster": 0, "clusterLabel": "People dementia, meet-up"},
        {"id": "b1", "title": "Haptic gloves", "x": 9.0, "y": 9.0, "cluster": 1, "clusterLabel": "Haptic, touch, tactile"},
        {"id": "b2", "title": "Tactile maps", "x": 9.1, "y": 9.0, "cluster": 1, "clusterLabel": "Haptic, touch, tactile"},
        {"id": "n1", "title": "Something else", "x": 3.0, "y": 3.0, "cluster": None, "clusterLabel": None},
    ]
    info = [
        {"id": 0, "label": "People dementia, meet-up", "size": 3, "terms": ["people dementia", "meet-up", "care"]},
        {"id": 1, "label": "Haptic, touch, tactile", "size": 2, "terms": ["haptic", "touch", "tactile"]},
    ]
    return papers, info


class FakeClient:
    model = "test-model"

    def __init__(self, replies):
        self.replies = replies
        self.prompts = []

    def complete(self, system, user):
        self.prompts.append((system, user))
        return self.replies.pop(0)


def test_normalize_name_keeps_1_to_3_words_without_quotes_or_trailing_punctuation():
    assert tn.normalize_name('"Dementia Care."') == "Dementia Care"
    assert tn.normalize_name("Topic: Haptic feedback\nbecause…") == "Haptic feedback"
    assert tn.normalize_name("Kids and ADHD") == "Kids and ADHD"
    assert tn.normalize_name("one two three four") is None
    assert tn.normalize_name("") is None
    assert tn.normalize_name("HCI") is None  # says nothing at CHI


def test_central_titles_are_the_papers_nearest_the_topic_centre():
    papers, _ = papers_and_info()
    titles = tn.central_titles(papers, 0, k=2)
    assert titles == ["Meet-ups for people with dementia", "Dementia care at home"]


def test_topic_key_depends_only_on_which_papers_are_in_the_topic():
    papers, _ = papers_and_info()
    reordered = list(reversed(papers))
    assert tn.topic_key(papers, 0) == tn.topic_key(reordered, 0)
    assert tn.topic_key(papers, 0) != tn.topic_key(papers, 1)


def test_name_topics_asks_the_model_and_sets_topic_and_paper_labels():
    papers, info = papers_and_info()
    client = FakeClient(["Dementia care", "Haptics"])
    store = tn.name_topics(papers, info, client=client, conference="ACM CHI 2026")
    assert [c["label"] for c in info] == ["Dementia care", "Haptics"]
    assert info[0]["autoLabel"] == "People dementia, meet-up"
    assert info[0]["terms"] == ["people dementia", "meet-up", "care"]  # kept
    assert {p["id"]: p["clusterLabel"] for p in papers}["a2"] == "Dementia care"
    assert {p["id"]: p["clusterLabel"] for p in papers}["n1"] is None
    system, user = client.prompts[0]
    assert "ACM CHI 2026" in system
    assert "people dementia" in user and "Dementia care at home" in user
    key = tn.topic_key(papers, 0)
    assert store["names"][key]["name"] == "Dementia care"
    assert store["names"][key]["source"] == "llm"


def test_a_stored_name_is_reused_without_the_model():
    papers, info = papers_and_info()
    first = tn.name_topics(papers, info, client=FakeClient(["Dementia care", "Haptics"]), conference="CHI")
    papers, info = papers_and_info()
    client = FakeClient([])
    tn.name_topics(papers, info, client=client, store=first, conference="CHI")
    assert client.prompts == []
    assert [c["label"] for c in info] == ["Dementia care", "Haptics"]


def test_without_a_model_or_a_stored_name_the_word_list_stays():
    papers, info = papers_and_info()
    tn.name_topics(papers, info, client=None, conference="CHI")
    assert [c["label"] for c in info] == ["People dementia, meet-up", "Haptic, touch, tactile"]


def test_an_override_wins_over_the_model_and_is_keyed_by_the_word_list():
    papers, info = papers_and_info()
    client = FakeClient(["Haptics"])
    store = tn.name_topics(
        papers, info, client=client, conference="CHI", overrides={"People dementia, meet-up": "Living with dementia"}
    )
    assert [c["label"] for c in info] == ["Living with dementia", "Haptics"]
    assert len(client.prompts) == 1
    assert store["names"][tn.topic_key(papers, 0)]["source"] == "manual"


def test_an_unusable_or_repeated_reply_falls_back_to_the_word_list():
    papers, info = papers_and_info()
    tn.name_topics(papers, info, client=FakeClient(["a very long topic name here", "x"]), conference="CHI")
    assert info[0]["label"] == "People dementia, meet-up"
    papers, info = papers_and_info()
    tn.name_topics(papers, info, client=FakeClient(["Touch", "Touch"]), conference="CHI")
    assert [c["label"] for c in info] == ["Touch", "Haptic, touch, tactile"]


def test_run_writes_names_into_papers_clusters_and_the_committed_store(tmp_path):
    conf = tmp_path / "conferences" / "c"
    (conf / "data").mkdir(parents=True)
    papers, info = papers_and_info()
    (conf / "config.json").write_text(json.dumps({"id": "c", "name": "CHI 2026"}))
    (conf / "data" / "papers.json").write_text(json.dumps(papers))
    (conf / "data" / "clusters.json").write_text(json.dumps(info))
    tn.run("c", root=tmp_path, client=FakeClient(["Dementia care", "Haptics"]))
    assert [c["label"] for c in json.loads((conf / "data" / "clusters.json").read_text())] == ["Dementia care", "Haptics"]
    assert json.loads((conf / "data" / "papers.json").read_text())[0]["clusterLabel"] == "Dementia care"
    stored = json.loads((conf / "data" / "topicNames.json").read_text())
    assert stored["model"] == "test-model" and len(stored["names"]) == 2


def test_apply_stored_reuses_committed_names_after_reclustering(tmp_path):
    papers, info = papers_and_info()
    store = tn.name_topics(papers, info, client=FakeClient(["Dementia care", "Haptics"]), conference="CHI")
    (tmp_path / "topicNames.json").write_text(json.dumps(store))
    papers, info = papers_and_info()
    tn.apply_stored(papers, info, tmp_path, {})
    assert [c["label"] for c in info] == ["Dementia care", "Haptics"]


def test_unknown_client_choice_is_refused():
    with pytest.raises(ValueError):
        tn.make_client("openai", {})
