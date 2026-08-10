def test_creature_name_implies_shape_without_llm(client):
    """「一条带鱼」is not vague — hairtail implies slim + long (mock rules, not LLM)."""
    app = client.post(
        "/generate/creature",
        json={
            "who": "小生物",
            "where": "潮汐池",
            "doing": "慢慢游",
            "detail": "一条带鱼",
        },
    ).json()["appearance"]
    assert app["body_shape"] == "slim"
    assert app["tail_length"] == "long"
    assert app["tail_shape"] == "ribbon"
    assert app["aspect"] > 1.15
    assert app["tail_span"] > 1.3
    assert app["body_color"] == "#9db0b8"  # silver hairtail, not random invent
    assert app["pattern"] == "scales"
    assert app["belly"] == "plain"
    assert app["skin"] == "solid"
    assert app["sparkle"] is False
    assert "带颜色" not in app.get("visual_cues", [])


def test_gold_body_blue_glow_not_all_blue(client):
    """Body color must not be stolen by a glow color word (蓝光)."""
    app = client.post(
        "/generate/creature",
        json={
            "who": "小生物",
            "where": "潮汐池",
            "doing": "慢慢游",
            "detail": "一条金色的带鱼，尾巴闪闪发着蓝光",
        },
    ).json()["appearance"]
    assert app["body_color"] == "#ca8a04"  # gold
    assert app["glow_color"] == "#60a5fa"  # blue glow accent
    assert app["body_color"] != app["glow_color"]
    assert app["sparkle"] is True
    assert app["pattern"] == "glow"
    assert app["body_shape"] == "slim"
    assert app["tail_shape"] == "ribbon"
    cues = app.get("visual_cues") or []
    assert any("金" in c for c in cues)
    assert any("蓝" in c for c in cues)


def test_orange_body_blue_tail(client):
    """「蓝色的尾巴」paints fin/tail, not the orange body."""
    app = client.post(
        "/generate/creature",
        json={
            "who": "小狐浪花",
            "where": "潮汐池",
            "doing": "慢慢游",
            "detail": "橙色身体，特别细长，超长的飘带尾巴，蓝色的尾巴",
        },
    ).json()["appearance"]
    assert app["body_color"] == "#ea580c"
    assert app["fin_color"] == "#2563eb"
    assert app["body_color"] != app["fin_color"]

def test_vague_prompt_returns_fixed_simple_fish(client):
    expected = {
        "species": "tidekit",
        "body_color": "#9aa3a7",
        "fin_color": "#c5cbce",
        "pattern": "scales",
        "sparkle": False,
        "tail_length": "medium",
        "body_shape": "round",
        "fin_size": "medium",
        "tail_shape": "triangle",
        "aspect": 1.0,
        "girth": 1.0,
        "tail_span": 1.0,
        "fin_span": 1.0,
    }
    for detail in ("", "一条小鱼", "做一条鱼", "小鱼"):
        app = client.post(
            "/generate/creature",
            json={
                "who": "小生物",
                "where": "潮汐池",
                "doing": "慢慢游",
                "detail": detail,
            },
        ).json()["appearance"]
        for key, value in expected.items():
            assert app[key] == value, f"{detail!r} {key}"
    score = client.post(
        "/generate/creature",
        json={"who": "小生物", "where": "潮汐池", "doing": "慢慢游", "detail": "一条小鱼"},
    ).json()["clarity_score"]
    assert score <= 20


def test_generate_creature_has_comparison_and_score(client):
    r = client.post(
        "/generate/creature",
        json={
            "child_id": 1,
            "lesson_id": "lesson_01",
            "who": "小狐浪花",
            "where": "灯塔浅滩",
            "doing": "追光点",
            "detail": "尾巴尖会闪",
        },
    )
    assert r.status_code == 200
    body = r.json()
    assert "appearance" in body
    assert body["appearance"]["name"] == "小狐浪花"
    assert 0 <= body["clarity_score"] <= 100
    assert isinstance(body.get("clarity_reasons"), list)
    assert len(body["clarity_reasons"]) >= 1
    assert body["comparison"]["vague_prompt"] == "做一条鱼"
    assert "小狐浪花" in body["comparison"]["specific_prompt"]


def test_save_creature_and_list_pond(client):
    gen = client.post(
        "/generate/creature",
        json={
            "who": "青壳贝贝",
            "where": "珊瑚石旁",
            "doing": "吐泡泡",
            "detail": "壳边反光",
        },
    ).json()
    save = client.post(
        "/creatures",
        json={
            "child_id": 1,
            "lesson_id": "lesson_01",
            "who": "青壳贝贝",
            "where": "珊瑚石旁",
            "doing": "吐泡泡",
            "detail": "壳边反光",
            "appearance": gen["appearance"],
            "clarity_score": gen["clarity_score"],
            "clarity_reasons": gen.get("clarity_reasons") or [],
            "prompt_text": gen["prompt_text"],
        },
    )
    assert save.status_code == 200
    creature_id = save.json()["id"]
    assert save.json()["points_awarded"] == 2

    pond = client.get("/pond", params={"child_id": 1, "top": 20})
    assert pond.status_code == 200
    body = pond.json()
    assert body["shared"] is True
    assert body["total"] >= 2
    assert body["top"] == 20
    ids = {c["id"] for c in body["creatures"]}
    assert creature_id in ids  # mine always included
    saved_row = next(c for c in body["creatures"] if c["id"] == creature_id)
    assert saved_row["prompt_text"]
    assert isinstance(saved_row.get("clarity_reasons"), list)
    assert len(saved_row["clarity_reasons"]) >= 1
    # Pond is capped: own fish ∪ score top-N (not the whole island dump)
    assert len(body["creatures"]) <= body["total"]
    assert len(body["creatures"]) <= 20 + 5  # top20 + a few of mine beyond top

    got = client.get(f"/creatures/{creature_id}")
    assert got.status_code == 200
    assert got.json()["name"] == "青壳贝贝"
    assert got.json()["clarity_reasons"]


def test_creature_blocked_words(client):
    r = client.post(
        "/generate/creature",
        json={
            "who": "坏人",
            "where": "战场",
            "doing": "打架",
            "detail": "流血",
        },
    )
    assert r.status_code == 400


def test_detail_color_and_sparkle_change_appearance(client):
    plain = client.post(
        "/generate/creature",
        json={
            "who": "小狐浪花",
            "where": "浅滩",
            "doing": "慢慢游",
            "detail": "一点点花纹",
        },
    ).json()["appearance"]
    glowing = client.post(
        "/generate/creature",
        json={
            "who": "小狐浪花",
            "where": "浅滩",
            "doing": "慢慢游",
            "detail": "闪耀的蓝色光芒",
        },
    ).json()["appearance"]
    assert glowing["sparkle"] is True
    assert glowing["pattern"] == "glow"
    assert glowing["body_color"].lower() in {"#2563eb", "#1e3a8a", "#7dd3fc"}
    assert plain["body_color"] != glowing["body_color"] or plain["sparkle"] != glowing["sparkle"]


def test_shape_cues_change_appearance_axes(client):
    base = client.post(
        "/generate/creature",
        json={
            "who": "浪花仔",
            "where": "浅滩",
            "doing": "慢慢游",
            "detail": "一点点花纹",
        },
    ).json()["appearance"]
    shaped = client.post(
        "/generate/creature",
        json={
            "who": "浪花仔",
            "where": "浅滩",
            "doing": "慢慢游",
            "detail": "有长长的尾巴，身子圆圆的，鳍很大",
        },
    ).json()["appearance"]
    assert shaped["tail_length"] == "long"
    assert shaped["body_shape"] == "plump"
    assert shaped["fin_size"] == "large"
    assert base["tail_length"] != shaped["tail_length"] or base["body_shape"] != shaped[
        "body_shape"
    ]
    for key in ("tail_length", "body_shape", "fin_size"):
        assert key in base
        assert key in shaped


def test_continuous_morph_responds_to_shape_words(client):
    slim = client.post(
        "/generate/creature",
        json={
            "who": "丝线仔",
            "where": "浅滩",
            "doing": "慢慢游",
            "detail": "特别细长的身子，超长的尾巴",
        },
    ).json()["appearance"]
    plump = client.post(
        "/generate/creature",
        json={
            "who": "鼓鼓仔",
            "where": "浅滩",
            "doing": "慢慢游",
            "detail": "特别肥美圆滚的身子，小鳍",
        },
    ).json()["appearance"]
    for key in ("aspect", "girth", "tail_span", "fin_span"):
        assert key in slim
        assert key in plump
    assert slim["aspect"] > plump["aspect"]
    assert plump["girth"] > slim["girth"]
    assert slim["tail_span"] > 1.4
    assert plump["fin_span"] < slim["fin_span"]
    assert slim["tail_shape"] == "triangle"
    assert slim["tail_length"] == "long"


def test_practice_chips_each_change_appearance(client):
    """Every practice tag must move a visible appearance axis vs a blank baseline."""
    base = client.post(
        "/generate/creature",
        json={
            "who": "小生物",
            "where": "潮汐池",
            "doing": "慢慢游",
            "detail": "",
        },
    ).json()["appearance"]

    cases = [
        ("橙色", {"body_color"}),
        ("青绿", {"body_color"}),
        ("金色", {"body_color"}),
        ("特别细长", {"body_shape", "aspect"}),
        ("圆滚滚", {"body_shape", "girth"}),
        ("超长尾巴", {"tail_length", "tail_span"}),
        ("飘带尾巴", {"tail_shape"}),
        ("会发光", {"sparkle"}),
        ("大鳍", {"fin_size", "fin_span"}),
        ("大眼睛", {"eye_size"}),
        ("分叉尾巴", {"tail_shape"}),
        ("爱心肚皮", {"belly"}),
        ("半透明", {"skin"}),
        ("吐泡泡", {"accessory"}),
    ]
    for detail, keys in cases:
        app = client.post(
            "/generate/creature",
            json={
                "who": "小生物",
                "where": "潮汐池",
                "doing": "慢慢游",
                "detail": detail,
            },
        ).json()["appearance"]
        assert any(app.get(k) != base.get(k) for k in keys), (detail, app, base)

    long_tail = client.post(
        "/generate/creature",
        json={
            "who": "小生物",
            "where": "潮汐池",
            "doing": "慢慢游",
            "detail": "超长尾巴",
        },
    ).json()["appearance"]
    ribbon = client.post(
        "/generate/creature",
        json={
            "who": "小生物",
            "where": "潮汐池",
            "doing": "慢慢游",
            "detail": "飘带尾巴",
        },
    ).json()["appearance"]
    assert long_tail["tail_shape"] == "triangle"
    assert long_tail["tail_length"] == "long"
    assert ribbon["tail_shape"] == "ribbon"
    assert long_tail["tail_shape"] != ribbon["tail_shape"]


def test_rich_parts_cues_change_appearance(client):
    rich = client.post(
        "/generate/creature",
        json={
            "who": "星角鳐",
            "where": "灯塔旁",
            "doing": "转圈",
            "detail": "分叉的大尾巴，头上有小角，眼睛大大的，背上高鳍，肚子有爱心，像水母一样半透明",
        },
    ).json()["appearance"]
    assert rich["tail_shape"] == "forked"
    assert rich["crest"] == "horn"
    assert rich["eye_size"] == "big"
    assert rich["dorsal"] == "tall"
    assert rich["belly"] == "heart"
    assert rich["skin"] == "soft"
    for key in (
        "tail_shape",
        "crest",
        "eye_size",
        "dorsal",
        "belly",
        "skin",
        "species",
    ):
        assert key in rich


def test_species_keywords_pick_distinct_body_plans(client):
    samples = [
        ("扁扁翼鳐", "翅膀一样的鳍", "sparkray"),
        ("提灯安康", "头上吊灯", "lantern"),
        ("盔甲贝贝", "硬壳扇贝背", "shellfin"),
        ("果冻泡泡", "圆鼓鼓像水母", "bubbler"),
        ("梭子小鱼", "流线身子", "tidekit"),
    ]
    seen = set()
    for who, detail, expected in samples:
        app = client.post(
            "/generate/creature",
            json={
                "who": who,
                "where": "浅滩",
                "doing": "慢慢游",
                "detail": detail,
            },
        ).json()["appearance"]
        assert app["species"] == expected, (who, app["species"])
        seen.add(app["species"])
    assert seen == {"sparkray", "lantern", "shellfin", "bubbler", "tidekit"}
