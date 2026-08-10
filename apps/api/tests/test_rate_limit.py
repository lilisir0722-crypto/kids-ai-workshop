"""Rate-limit behaviour for soft-launch abuse protection."""

import os

# Must set before app import (conftest also pins this).
os.environ.setdefault("RATE_LIMIT_ENABLED", "1")

from app.services.rate_limit import reset_rate_limits


def test_generate_creature_rate_limited(client):
    reset_rate_limits()
    os.environ["RATE_LIMIT_ENABLED"] = "1"
    payload = {
        "who": "浪花",
        "where": "浅滩",
        "doing": "慢慢游",
        "detail": "橙色",
    }
    codes = []
    for _ in range(5):
        codes.append(client.post("/generate/creature", json=payload).status_code)
    assert codes.count(200) == 4
    assert codes[-1] == 429
    assert client.post("/generate/creature", json=payload).headers.get("retry-after")


def test_guest_rate_limited(client):
    reset_rate_limits()
    os.environ["RATE_LIMIT_ENABLED"] = "1"
    codes = [
        client.post("/auth/guest", json={"display_name": f"娃{i}"}).status_code
        for i in range(11)
    ]
    assert codes.count(200) == 10
    assert codes[-1] == 429


def test_rate_limit_can_be_disabled(client):
    reset_rate_limits()
    os.environ["RATE_LIMIT_ENABLED"] = "0"
    for i in range(6):
        r = client.post(
            "/generate/creature",
            json={
                "who": "浪花",
                "where": "浅滩",
                "doing": "慢慢游",
                "detail": f"橙色{i}",
            },
        )
        assert r.status_code == 200
