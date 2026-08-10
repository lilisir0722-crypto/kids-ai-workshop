def _sample_pages():
    return [
        {"title": "开始", "body": "小狐出发了"},
        {"title": "发现", "body": "贝壳在发光"},
        {"title": "结尾", "body": "灵感岛多了一个故事"},
    ]


def test_create_and_get_work(client):
    create = client.post(
        "/works",
        json={
            "child_id": 1,
            "lesson_id": "lesson_01",
            "title": "小狐阿亮的星光卡片",
            "pages": _sample_pages(),
            "prompt_text": "谁+哪里+做什么",
        },
    )
    assert create.status_code == 200
    work_id = create.json()["id"]
    assert work_id
    assert create.json()["points_awarded"] == 2

    got = client.get(f"/works/{work_id}")
    assert got.status_code == 200
    body = got.json()
    assert body["id"] == work_id
    assert body["title"] == "小狐阿亮的星光卡片"
    assert len(body["pages"]) == 3
    assert body["child_display_name"] == "乐乐"
    assert body["knowledge_point"] == "指令越具体，潮汐池里的它越像你想的"
    assert body["lesson_id"] == "lesson_01"


def test_generate_points_awarded_once(client):
    payload = {
        "child_id": 1,
        "lesson_id": "lesson_01",
        "title": "第一次作品",
        "pages": _sample_pages(),
        "prompt_text": "",
    }
    first = client.post("/works", json=payload)
    second = client.post(
        "/works",
        json={**payload, "title": "第二次作品"},
    )
    assert first.json()["points_awarded"] == 2
    assert second.json()["points_awarded"] == 0

    progress = client.get("/sessions/lesson_01", params={"child_id": 1})
    assert progress.json()["points_earned"] == 2


def test_parent_summary_from_creature(client):
    client.post(
        "/sessions/lesson_01/advance",
        json={"stage": "teach", "child_id": 1},
    )
    client.post(
        "/sessions/lesson_01/advance",
        json={
            "stage": "practice",
            "child_id": 1,
            "practice": {
                "who": "小狐浪花",
                "where": "灯塔边",
                "doing": "追光",
                "detail": "尾巴闪",
            },
        },
    )
    gen = client.post(
        "/generate/creature",
        json={
            "who": "小狐浪花",
            "where": "灯塔边",
            "doing": "追光",
            "detail": "尾巴闪",
        },
    ).json()
    create = client.post(
        "/creatures",
        json={
            "child_id": 1,
            "lesson_id": "lesson_01",
            "who": "小狐浪花",
            "where": "灯塔边",
            "doing": "追光",
            "detail": "尾巴闪",
            "appearance": gen["appearance"],
            "clarity_score": gen["clarity_score"],
            "prompt_text": gen["prompt_text"],
        },
    )
    creature_id = create.json()["id"]

    summary = client.get("/parent/summary", params={"child_id": 1})
    assert summary.status_code == 200
    items = summary.json()
    assert len(items) >= 1
    item = next(i for i in items if i["work_id"] == creature_id)
    assert "小狐浪花" in item["built"]
    assert "说清楚分" in item["built"]
    assert item["practiced"] == "给 AI 说具体：指令越具体，潮汐池里的它越像你想的"
    assert item["lesson_id"] == "lesson_01"
    assert item.get("kind") == "creature"

    progress = client.get("/sessions/lesson_01", params={"child_id": 1})
    assert progress.json()["stage"] == "done"
