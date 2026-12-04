import numpy as np

from pipeline import clusters


def unit(v):
    v = np.asarray(v, dtype=float)
    return v / np.linalg.norm(v)


def setup():
    """Topic 0 around e0, topic 1 around e1; p4 is unclustered but means topic 1."""
    e = np.eye(4)
    rows = [
        unit(e[0] + 0.1 * e[2]),  # p0, topic 0
        unit(e[0] + 0.1 * e[3]),  # p1, topic 0
        unit(e[1] + 0.1 * e[2]),  # p2, topic 1
        unit(e[1] + 0.1 * e[3]),  # p3, topic 1
        unit(e[1] + 0.5 * e[0]),  # p4, unclustered: closer to topic 1
        unit(e[2] + e[3]),  # p5, unclustered: unrelated to both
    ]
    papers = [{"id": f"p{i}", "cluster": c} for i, c in enumerate([0, 0, 1, 1, None, None])]
    info = [{"id": 0, "label": "Zero", "size": 2, "terms": []}, {"id": 1, "label": "One", "size": 2, "terms": []}]
    return papers, info, np.array(rows, dtype="float32")


def test_each_paper_gets_its_fit_to_the_topics_as_percentages_its_own_topic_first():
    papers, info, emb = setup()
    clusters.add_topic_fit(papers, info, emb)
    p0 = papers[0]["topicFit"]
    assert p0[0]["id"] == 0 and p0[0]["label"] == "Zero"
    assert 90 <= p0[0]["fit"] <= 100
    assert all(isinstance(t["fit"], int) and 0 <= t["fit"] <= 100 for t in p0)
    assert papers[0]["clusterLabel"] == "Zero"


def test_an_unclustered_paper_gets_the_topic_it_fits_best_but_stays_off_the_map_groups():
    papers, info, emb = setup()
    clusters.add_topic_fit(papers, info, emb)
    p4 = papers[4]
    assert p4["cluster"] is None  # map labels only use the map's groups
    assert p4["topicFit"][0]["id"] == 1 and p4["clusterLabel"] == "One"
    assert p4["topicSource"] == "nearest"
    assert papers[0]["topicSource"] == "map"


def test_topics_listed_are_at_most_three_and_others_only_when_they_fit_somewhat():
    papers, info, emb = setup()
    clusters.add_topic_fit(papers, info, emb)
    for p in papers:
        fits = p["topicFit"]
        assert 1 <= len(fits) <= 3
        assert all(t["fit"] >= clusters.OTHER_TOPIC_MIN_FIT for t in fits[1:])


def test_relabel_follows_renamed_topics():
    papers, info, emb = setup()
    clusters.add_topic_fit(papers, info, emb)
    info[1]["label"] = "Renamed"
    clusters.relabel(papers, info)
    assert papers[4]["clusterLabel"] == "Renamed" and papers[4]["topicFit"][0]["label"] == "Renamed"
