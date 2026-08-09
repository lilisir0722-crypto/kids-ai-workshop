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
    assert body["knowledge_point"] == "线索越清楚，结果越稳"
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


def test_parent_summary(client):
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
                "who": "小狐阿亮",
                "where": "灯塔边",
                "doing": "送卡片",
                "detail": "会发光",
            },
        },
    )
    # skip generate advance; save work then set reflection via advance reflect after generate
    client.post(
        "/sessions/lesson_01/advance",
        json={"stage": "generate", "child_id": 1},
    )
    create = client.post(
        "/works",
        json={
            "child_id": 1,
            "lesson_id": "lesson_01",
            "title": "小狐阿亮的星光卡片",
            "pages": _sample_pages(),
            "prompt_text": "",
        },
    )
    work_id = create.json()["id"]
    client.post(
        "/sessions/lesson_01/advance",
        json={
            "stage": "reflect",
            "child_id": 1,
            "reflection": "要把谁、在哪里、做什么说清楚",
        },
    )

    summary = client.get("/parent/summary", params={"child_id": 1})
    assert summary.status_code == 200
    items = summary.json()
    assert len(items) >= 1
    item = next(i for i in items if i["work_id"] == work_id)
    assert item["built"] == "《小狐阿亮的星光卡片》故事页"
    assert item["practiced"] == "说具体：线索越清楚，结果越稳"
    assert item["reflection"] == "要把谁、在哪里、做什么说清楚"
    assert item["lesson_id"] == "lesson_01"
