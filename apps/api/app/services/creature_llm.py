"""LLM-first creature appearance + clarity scoring (rules are fallback only)."""

from __future__ import annotations

import os
import re

from app.services.llm import chat_json, llm_configured


def creature_gen_mode() -> str:
    return os.getenv("CREATURE_GEN_MODE", "llm").strip().lower() or "llm"


CREATURE_GEN_MODE = creature_gen_mode()

_HEX = re.compile(r"^#[0-9a-fA-F]{6}$")
_ALLOWED_PATTERN = {"spots", "stripes", "glow", "scales", "dots"}
_ALLOWED_ACCESSORY = {
    "none",
    "crown",
    "shell",
    "bubble",
    "lantern",
    "star",
    "pearl",
    "coral",
}
_ALLOWED_MOTION = {"drift", "zigzag", "circle", "dash"}
_ALLOWED_TAIL = {"short", "medium", "long"}
_ALLOWED_BODY = {"slim", "round", "plump"}
_ALLOWED_FIN = {"small", "medium", "large"}
_ALLOWED_TAIL_SHAPE = {"triangle", "fan", "crescent", "forked", "ribbon"}
_ALLOWED_CREST = {"none", "horn", "whiskers", "antenna", "fringe"}
_ALLOWED_EYE = {"small", "medium", "big"}
_ALLOWED_DORSAL = {"none", "small", "tall"}
_ALLOWED_BELLY = {"plain", "stripe", "freckles", "heart"}
_ALLOWED_SKIN = {"solid", "soft", "shiny"}
_ALLOWED_SPECIES = {"tidekit", "shellfin", "lantern", "sparkray", "bubbler"}

# Keep prompt short — long system text + big base JSON was timing out (~25s).
_SYSTEM = """你是儿童潮汐池造型师。只输出 JSON。
字段: name, species(tidekit|shellfin|lantern|sparkray|bubbler),
body_color,fin_color,glow_color(#RRGGBB),
pattern(spots|stripes|glow|scales|dots), accessory(none|crown|shell|bubble|lantern|star|pearl|coral),
motion(drift|zigzag|circle|dash), sparkle(bool),
tail_length(short|medium|long), tail_shape(triangle|fan|crescent|forked|ribbon),
body_shape(slim|round|plump), fin_size(small|medium|large),
crest(none|horn|whiskers|antenna|fringe), eye_size(small|medium|big),
dorsal(none|small|tall), belly(plain|stripe|freckles|heart), skin(solid|soft|shiny),
aspect(0.7-1.6), girth(0.65-1.5), tail_span(0.6-2.0), fin_span(0.6-1.7),
heard(string[]), bio(≤30字),
clarity_score(0-100), clarity_reasons(2-5条短中文)。
规则:
- 空/「一条小鱼」→灰鱼#9aa3a7, round, medium, triangle, score≤20
- 身体色写在 body_color；「蓝色的尾巴/尾鳍」必须写到 fin_color，不要涂到全身
- 「蓝光」→ glow_color+sparkle，身体可保持原色
- 没写的颜色/装饰别乱加；带鱼→slim+long+ribbon+aspect≥1.3
- 「超长尾巴」→tail_length=long + tail_shape=triangle（尖长尾）；「飘带尾巴」→ribbon（唯一用飘带形）
- 「大眼睛」→eye_size=big；「大鳍」→fin_size=large；「会发光」→sparkle+glow
- 评分看指令清不清楚；reasons 必须对应孩子原词"""


def _valid_hex(value: object, fallback: str) -> str:
    if isinstance(value, str) and _HEX.match(value.strip()):
        return value.strip()
    return fallback


def _merge_enum(merged: dict, data: dict, key: str, allowed: set[str]) -> None:
    value = data.get(key)
    if value in allowed:
        merged[key] = value


def _merge_float(merged: dict, data: dict, key: str, lo: float = 0.55, hi: float = 2.05) -> None:
    value = data.get(key)
    if isinstance(value, (int, float)) and lo <= float(value) <= hi:
        merged[key] = round(float(value), 3)


def _parse_clarity(data: dict) -> dict[str, object] | None:
    raw_score = data.get("clarity_score")
    if isinstance(raw_score, bool) or not isinstance(raw_score, (int, float)):
        return None
    score = max(0, min(100, int(round(float(raw_score)))))
    reasons_raw = data.get("clarity_reasons")
    reasons: list[str] = []
    if isinstance(reasons_raw, list):
        for item in reasons_raw:
            text = str(item).strip()
            if text:
                reasons.append(text[:40])
            if len(reasons) >= 5:
                break
    if not reasons:
        return None
    return {"score": score, "reasons": reasons}


def enhance_appearance_with_llm(
    *,
    who: str,
    where: str,
    doing: str,
    detail: str,
    base: dict,
) -> tuple[dict, str | None, dict[str, object] | None]:
    """
    Ask the model for appearance + 「说清楚分」.
    Returns (appearance, 'llm'|None, clarity|{score,reasons}|None).
    """
    del where, doing
    if creature_gen_mode() != "llm" or not llm_configured():
        return base, None, None

    desc = (detail or "").strip() or "(空)"
    # Tiny user payload — do not dump the whole base dict (was huge + slow).
    user = (
        f"外形描述：{desc}\n"
        f"名字线索：{who or '无'}\n"
        f"默认名：{base.get('name') or '小生物'}"
    )
    data = chat_json(_SYSTEM, user, tier="flash", max_tokens=650)
    if not data:
        return base, None, None

    merged = dict(base)
    if isinstance(data.get("name"), str) and data["name"].strip():
        merged["name"] = data["name"].strip()[:16]
    merged["body_color"] = _valid_hex(data.get("body_color"), base["body_color"])
    merged["fin_color"] = _valid_hex(data.get("fin_color"), base["fin_color"])
    merged["glow_color"] = _valid_hex(
        data.get("glow_color"), base.get("glow_color") or base["fin_color"]
    )
    _merge_enum(merged, data, "pattern", _ALLOWED_PATTERN)
    _merge_enum(merged, data, "accessory", _ALLOWED_ACCESSORY)
    _merge_enum(merged, data, "motion", _ALLOWED_MOTION)
    _merge_enum(merged, data, "species", _ALLOWED_SPECIES)
    _merge_enum(merged, data, "tail_length", _ALLOWED_TAIL)
    _merge_enum(merged, data, "body_shape", _ALLOWED_BODY)
    _merge_enum(merged, data, "fin_size", _ALLOWED_FIN)
    _merge_enum(merged, data, "tail_shape", _ALLOWED_TAIL_SHAPE)
    _merge_enum(merged, data, "crest", _ALLOWED_CREST)
    _merge_enum(merged, data, "eye_size", _ALLOWED_EYE)
    _merge_enum(merged, data, "dorsal", _ALLOWED_DORSAL)
    _merge_enum(merged, data, "belly", _ALLOWED_BELLY)
    _merge_enum(merged, data, "skin", _ALLOWED_SKIN)
    for key in ("aspect", "girth", "tail_span", "fin_span"):
        _merge_float(merged, data, key)
    if isinstance(data.get("sparkle"), bool):
        merged["sparkle"] = data["sparkle"]
        if merged["sparkle"]:
            merged["pattern"] = "glow"
    bio = data.get("bio")
    if isinstance(bio, str) and bio.strip():
        merged["bio"] = bio.strip()[:40]
    heard = data.get("heard")
    if isinstance(heard, list):
        merged["visual_cues"] = [str(x)[:20] for x in heard if str(x).strip()][:12]

    return merged, "llm", _parse_clarity(data)
