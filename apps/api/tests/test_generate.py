def test_generate_story_three_pages(client):
    r = client.post(
        "/generate/story",
        json={
            "child_id": 1,
            "lesson_id": "lesson_01",
            "who": "小狐阿亮",
            "where": "灵感岛沙滩",
            "doing": "捡发光贝壳",
            "detail": "贝壳会唱歌",
        },
    )
    assert r.status_code == 200
    pages = r.json()["pages"]
    assert len(pages) == 3
    assert all("body" in p for p in pages)


def test_blocked_words_rejected(client):
    r = client.post(
        "/generate/story",
        json={
            "child_id": 1,
            "lesson_id": "lesson_01",
            "who": "坏人",
            "where": "战场",
            "doing": "打架",
            "detail": "流血",
        },
    )
    assert r.status_code == 400
