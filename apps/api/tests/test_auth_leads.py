def test_guest_auth_creates_child(client):
    r = client.post("/auth/guest", json={"display_name": "豆豆"})
    assert r.status_code == 200
    body = r.json()
    assert body["display_name"] == "豆豆"
    assert body["child_id"] >= 1
    assert body["token"]

    me = client.get("/auth/me", params={"token": body["token"]})
    assert me.status_code == 200
    assert me.json()["child_id"] == body["child_id"]


def test_lead_requires_contact(client):
    bad = client.post("/leads", json={"child_id": 1, "source": "test"})
    assert bad.status_code == 400

    guest = client.post("/auth/guest", json={"display_name": "米米"}).json()
    ok = client.post(
        "/leads",
        json={
            "child_id": guest["child_id"],
            "display_name": "米米",
            "phone": "13800138000",
            "source": "lesson_01",
        },
    )
    assert ok.status_code == 200
    assert ok.json()["ok"] is True


def test_health_reports_gen_mode(client):
    r = client.get("/health")
    assert r.status_code == 200
    assert "creature_gen_mode" in r.json()
