def test_generate_story_four_pages_with_comparison(client):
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
    body = r.json()
    pages = body["pages"]
    assert len(pages) == 4
    assert all("body" in p and "title" in p for p in pages)
    assert "小狐阿亮" in pages[0]["body"]
    assert pages[0]["mood"] == "cover"
    assert pages[0]["art"] == "fox"
    assert body["cover_art"] == "fox"
    cmp_ = body["comparison"]
    assert cmp_["vague_prompt"] == "做个故事"
    assert "瞎猜" in cmp_["vague_output"]
    assert "小狐阿亮" in cmp_["specific_prompt"]
    assert "灵感岛沙滩" in cmp_["specific_output"]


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
