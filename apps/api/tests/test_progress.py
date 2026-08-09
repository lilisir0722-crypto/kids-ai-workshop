def test_complete_teach_awards_points(client):
    r = client.post(
        "/sessions/lesson_01/advance", json={"stage": "teach", "child_id": 1}
    )
    assert r.status_code == 200
    body = r.json()
    assert body["stage"] == "practice"
    assert body["points_earned"] >= 1


def test_get_session_returns_current_stage(client):
    r = client.get("/sessions/lesson_01", params={"child_id": 1})
    assert r.status_code == 200
    body = r.json()
    assert body["stage"] == "teach"
    assert body["points_earned"] == 0


def test_advance_rejects_wrong_stage(client):
    r = client.post(
        "/sessions/lesson_01/advance",
        json={"stage": "practice", "child_id": 1},
    )
    assert r.status_code == 400
