"""Parametric tide-pool creature from kids' prompt slots (mock / deterministic)."""

from __future__ import annotations

import hashlib
import re

VAGUE_PROMPT = "做一条鱼"
VAGUE_OUTPUT = (
    "一条灰色的普通小鱼，看不出是谁做的。\n"
    "（指令太模糊，AI 只能瞎猜。）"
)

SPECIES = ("tidekit", "shellfin", "lantern", "sparkray", "bubbler")
PATTERNS = ("spots", "stripes", "glow", "scales", "dots")
ACCESSORIES = ("none", "crown", "shell", "bubble", "lantern", "star", "pearl", "coral")
MOTIONS = ("drift", "zigzag", "circle", "dash")
TAIL_LENGTHS = ("short", "medium", "long")
BODY_SHAPES = ("slim", "round", "plump")
FIN_SIZES = ("small", "medium", "large")
TAIL_SHAPES = ("triangle", "fan", "crescent", "forked", "ribbon")
CRESTS = ("none", "horn", "whiskers", "antenna", "fringe")
EYE_SIZES = ("small", "medium", "big")
DORSALS = ("none", "small", "tall")
BELLIES = ("plain", "stripe", "freckles", "heart")
SKINS = ("solid", "soft", "shiny")

# (body, fin) — used when no color word is found
PALETTE = [
    ("#e07a3a", "#f0c14a"),
    ("#3a9b6a", "#7ec8d3"),
    ("#c47b2b", "#e8d5b5"),
    ("#5a7fd4", "#b8e0e8"),
    ("#d45a8c", "#f0c14a"),
    ("#1f6f7a", "#7ec8d3"),
    ("#8b5a2b", "#e07a3a"),
]

# Chinese color words → body / fin / glow
COLOR_WORDS: list[tuple[str, tuple[str, str, str]]] = [
    (r"深蓝|藏青|靛蓝", ("#1e3a8a", "#60a5fa", "#93c5fd")),
    (r"浅蓝|淡蓝|天空蓝", ("#7dd3fc", "#e0f2fe", "#bae6fd")),
    (r"蓝|蔚蓝|宝蓝|青色|青蓝", ("#2563eb", "#93c5fd", "#60a5fa")),
    (r"粉红|桃红|玫红", ("#ec4899", "#fbcfe8", "#f9a8d4")),
    (r"红|朱红|大红", ("#dc2626", "#fca5a5", "#f87171")),
    (r"橙|橘", ("#ea580c", "#fdba74", "#fb923c")),
    (r"金|黄金|金色", ("#ca8a04", "#fde047", "#facc15")),
    (r"黄|柠檬黄", ("#eab308", "#fef08a", "#fde047")),
    (r"绿|翠绿|草绿", ("#16a34a", "#86efac", "#4ade80")),
    (r"紫|薰衣草|堇", ("#7c3aed", "#c4b5fd", "#a78bfa")),
    (r"白|银色|银白", ("#e5e7eb", "#f8fafc", "#ffffff")),
    (r"黑|墨", ("#1f2937", "#6b7280", "#9ca3af")),
    (r"彩虹|七彩", ("#e07a3a", "#a78bfa", "#f0c14a")),
]


def _digest(*parts: str) -> str:
    return hashlib.sha256("｜".join(parts).encode("utf-8")).hexdigest()


def _pick(seq: tuple[str, ...] | list, digest: str, offset: int = 0) -> str:
    idx = int(digest[offset : offset + 2], 16) % len(seq)
    return seq[idx]


def _find_color(text: str) -> tuple[str, str, str] | None:
    """First color palette in text (legacy helper). Prefer _resolve_colors."""
    hits = _color_hits(text)
    return hits[0]["colors"] if hits else None


def _color_hits(text: str) -> list[dict]:
    hits: list[dict] = []
    for pattern, colors in COLOR_WORDS:
        for m in re.finditer(pattern, text):
            hits.append(
                {
                    "start": m.start(),
                    "end": m.end(),
                    "word": m.group(0),
                    "colors": colors,
                }
            )
    hits.sort(key=lambda h: h["start"])
    return hits


def _is_glow_color_context(text: str, hit: dict) -> bool:
    """True when the color word paints light/glow, not the body (e.g. 蓝光)."""
    end = hit["end"]
    after = text[end : end + 4]
    # 「蓝光」→ glow only; 「蓝色 / 蓝色光芒」→ body (+ glow) color, not glow-only.
    if after.startswith("光"):
        return True
    window = text[max(0, hit["start"] - 8) : min(len(text), end + 6)]
    if re.search(r"(尾巴|尾尖).{0,10}" + re.escape(hit["word"]) + r"光", window):
        return True
    if re.search(r"发着?" + re.escape(hit["word"]) + r"光", window):
        return True
    return False


def _is_fin_color_context(text: str, hit: dict) -> bool:
    """True when color paints the tail/fin (蓝色的尾巴), not the whole body."""
    start, end = hit["start"], hit["end"]
    after = text[end : end + 8]
    before = text[max(0, start - 8) : start]
    if re.match(r"色的?(尾巴|尾鳍|鳍|尾)", after):
        return True
    if re.search(r"(尾巴|尾鳍|鳍|尾)$", before) and re.match(r"色?", after):
        return True
    window = text[max(0, start - 2) : min(len(text), end + 10)]
    if re.search(r"(尾巴|尾鳍).{0,4}" + re.escape(hit["word"]), window):
        return True
    if re.search(re.escape(hit["word"]) + r"色的?(尾巴|尾鳍|鳍)", window):
        return True
    return False


def _resolve_colors(
    text: str, implied: dict[str, str] | None = None
) -> tuple[str, str, str, list[str]]:
    """
    Body vs fin vs glow colors.

    「橙色身体 + 蓝色的尾巴」→ orange body, blue fin.
    「金色的带鱼，尾巴闪闪发着蓝光」→ gold body, blue glow.
    """
    implied = implied or {}
    hits = _color_hits(text)
    if not hits:
        if implied.get("body_color") and implied.get("fin_color"):
            glow = implied.get("glow_color") or implied["fin_color"]
            return implied["body_color"], implied["fin_color"], glow, []
        return "#9aa3a7", "#c5cbce", "#c5cbce", []

    glow_hits = [h for h in hits if _is_glow_color_context(text, h)]
    fin_hits = [
        h
        for h in hits
        if _is_fin_color_context(text, h) and not _is_glow_color_context(text, h)
    ]
    body_hits = [
        h
        for h in hits
        if not _is_glow_color_context(text, h) and not _is_fin_color_context(text, h)
    ]

    cues: list[str] = []
    if body_hits:
        body, default_fin, default_glow = body_hits[0]["colors"]
        cues.append(body_hits[0]["word"])
    elif implied.get("body_color") and implied.get("fin_color"):
        body = implied["body_color"]
        default_fin = implied["fin_color"]
        default_glow = implied.get("glow_color") or default_fin
    else:
        body, default_fin, default_glow = "#9aa3a7", "#c5cbce", "#c5cbce"

    if fin_hits:
        # Fin/tail uses that palette's body fill (solid blue tail, not washed accent).
        fin = fin_hits[0]["colors"][0]
        cues.append(f"{fin_hits[0]['word']}尾巴")
    else:
        fin = default_fin

    if glow_hits:
        glow_color = glow_hits[0]["colors"][2]
        cues.append(f"{glow_hits[0]['word']}光")
    else:
        glow_color = default_glow

    return body, fin, glow_color, cues


def apply_prompt_colors(appearance: dict, text: str) -> dict:
    """Ground body/fin/glow colors in the kid's words (works for LLM + mock)."""
    text = (text or "").strip()
    if not text:
        return appearance
    body, fin, glow, cues = _resolve_colors(text, {})
    out = dict(appearance)
    hits = _color_hits(text)
    if any(not _is_glow_color_context(text, h) and not _is_fin_color_context(text, h) for h in hits):
        out["body_color"] = body
    if any(_is_fin_color_context(text, h) for h in hits):
        out["fin_color"] = fin
    if any(_is_glow_color_context(text, h) for h in hits):
        out["glow_color"] = glow
    # Single non-part color still paints body (+ default fin from palette) via build;
    # for LLM results, if only body color words exist, keep model fin unless body-only
    # phrase like「橙色」without 身体 — still update body.
    if hits and not any(_is_fin_color_context(text, h) for h in hits):
        if any(not _is_glow_color_context(text, h) for h in hits):
            out["body_color"] = body
            # If kid only said one overall color (橙色身体 / 蓝色), sync fin softly
            # unless they already split body vs tail.
            if re.search(r"身体|身子|身", text) and not re.search(r"尾巴|尾鳍", text):
                out["fin_color"] = fin
            elif not re.search(r"身体|身子|身|尾巴|尾鳍|光", text):
                out["fin_color"] = fin
    if cues:
        existing = out.get("visual_cues") if isinstance(out.get("visual_cues"), list) else []
        merged_cues = list(dict.fromkeys([*existing, *cues]))[:12]
        out["visual_cues"] = merged_cues
    return out


# Creature nouns kids use that already imply a silhouette (no LLM required).
# Explicit words like「肥美」still win over these defaults later.
_SHAPE_NAME_RULES: list[tuple[str, dict[str, str]]] = [
    (
        r"带鱼|鳗鱼|黄鳝|泥鳅",
        {
            "body_shape": "slim",
            "tail_length": "long",
            "tail_shape": "ribbon",
            "species": "tidekit",
            # Silver-gray — typical hairtail look; not a random palette invent.
            "body_color": "#9db0b8",
            "fin_color": "#c5d0d6",
            "glow_color": "#c5d0d6",
        },
    ),
    (
        r"河豚|气泡鱼",
        {
            "body_shape": "plump",
            "tail_length": "short",
            "species": "bubbler",
            "body_color": "#7ec8d3",
            "fin_color": "#b8e0e8",
            "glow_color": "#b8e0e8",
        },
    ),
    (
        r"魔鬼鱼|鳐鱼|魟鱼|蝠鲼",
        {
            "body_shape": "slim",
            "fin_size": "large",
            "species": "sparkray",
            "body_color": "#5a6a8a",
            "fin_color": "#8a9bb8",
            "glow_color": "#8a9bb8",
        },
    ),
    (
        r"金鱼",
        {
            "body_shape": "plump",
            "tail_shape": "fan",
            "fin_size": "large",
            "species": "shellfin",
            "body_color": "#e07a3a",
            "fin_color": "#f0c14a",
            "glow_color": "#f0c14a",
        },
    ),
]


def _implied_from_creature_name(text: str) -> dict[str, str]:
    for pattern, attrs in _SHAPE_NAME_RULES:
        if re.search(pattern, text):
            return dict(attrs)
    return {}


def _infer_tail_length(text: str, digest: str) -> str:
    if re.search(r"长长|很长|超长|飘逸|飘飘|长尾巴|尾巴很长|长尾", text):
        return "long"
    if re.search(r"短短|很短|短尾巴|尾巴很短|短尾", text):
        return "short"
    if re.search(r"尾巴", text) and re.search(r"长", text):
        return "long"
    if re.search(r"尾巴", text) and re.search(r"短", text):
        return "short"
    del digest
    implied = _implied_from_creature_name(text).get("tail_length")
    if implied in TAIL_LENGTHS:
        return implied
    return "medium"


def _infer_body_shape(text: str, digest: str) -> str:
    if re.search(
        r"肥美|圆圆|圆滚|胖乎|胖胖|鼓鼓|圆滚滚|身子圆|身体圆|胖墩|丰满",
        text,
    ):
        return "plump"
    if re.search(
        r"细长|瘦瘦|细细|苗条|瘦长|身子细|身体细|纤细|修长|狭长",
        text,
    ):
        return "slim"
    if re.search(r"圆|胖|肥", text):
        return "plump"
    if re.search(r"瘦|细", text):
        return "slim"
    del digest
    implied = _implied_from_creature_name(text).get("body_shape")
    if implied in BODY_SHAPES:
        return implied
    return "round"


def _infer_fin_size(text: str, digest: str) -> str:
    if re.search(r"大鳍|宽鳍|鳍很大|大大的鳍|很大的鳍|鳍宽|扇形鳍", text):
        return "large"
    if re.search(r"小鳍|鳍很小|小小的鳍|很小的鳍|鳍窄", text):
        return "small"
    if re.search(r"鳍", text) and re.search(r"大|宽|扇", text):
        return "large"
    if re.search(r"鳍", text) and re.search(r"小|窄", text):
        return "small"
    del digest
    implied = _implied_from_creature_name(text).get("fin_size")
    if implied in FIN_SIZES:
        return implied
    return "medium"


def _intensity(text: str) -> float:
    """Kids often pile intensifiers — push continuous morphs further."""
    if re.search(r"特别|超级|超超|非常|巨|极端|无比", text):
        return 1.2
    if re.search(r"很|好|挺|真的|好长|好细|好肥", text):
        return 1.1
    return 1.0


def _clamp(value: float, lo: float, hi: float) -> float:
    return max(lo, min(hi, value))


def _jitter(digest: str, start: int, spread: float = 0.05) -> float:
    n = int(digest[start : start + 2], 16) % 21  # 0..20
    return 1.0 + (n - 10) / 10.0 * spread


def build_morph(
    *,
    body_shape: str,
    tail_length: str,
    fin_size: str,
    text: str,
    digest: str,
) -> dict[str, float]:
    """
    Continuous silhouette floats (A+B). Enums stay for labels/compat;
    render prefers these for exaggerated 细长/肥美/长尾巴/大鳍.
    """
    aspect0 = {"slim": 1.34, "round": 1.0, "plump": 0.84}.get(body_shape, 1.0)
    girth0 = {"slim": 0.7, "round": 1.0, "plump": 1.34}.get(body_shape, 1.0)
    tail0 = {"short": 0.68, "medium": 1.05, "long": 1.78}.get(tail_length, 1.05)
    fin0 = {"small": 0.65, "medium": 1.05, "large": 1.72}.get(fin_size, 1.05)
    inten = _intensity(text)

    if body_shape == "slim":
        aspect0 *= inten
        girth0 /= inten**0.35
    elif body_shape == "plump":
        girth0 *= inten
        aspect0 /= inten**0.25
    if tail_length == "long":
        tail0 *= inten
    elif tail_length == "short":
        tail0 /= inten**0.4
    if fin_size == "large":
        fin0 *= inten
    elif fin_size == "small":
        fin0 /= inten**0.4

    return {
        "aspect": round(_clamp(aspect0 * _jitter(digest, 30), 0.68, 1.6), 3),
        "girth": round(_clamp(girth0 * _jitter(digest, 32), 0.62, 1.55), 3),
        "tail_span": round(_clamp(tail0 * _jitter(digest, 34), 0.55, 2.05), 3),
        "fin_span": round(_clamp(fin0 * _jitter(digest, 36), 0.55, 1.75), 3),
    }


def _infer_tail_shape(text: str, digest: str) -> str:
    if re.search(r"分叉|叉尾|双叉|燕尾", text):
        return "forked"
    if re.search(r"月牙|弯弯|弯尾|新月", text):
        return "crescent"
    if re.search(r"飘带|丝带|飘飘|飘逸.*尾|纱", text):
        return "ribbon"
    if re.search(r"扇形|扇尾|孔雀", text):
        return "fan"
    if re.search(r"三角|尖尾", text):
        return "triangle"
    # 「超长尾巴」= long pointed tail. Do NOT map to ribbon — that is reserved for 飘带.
    del digest
    implied = _implied_from_creature_name(text).get("tail_shape")
    if implied in TAIL_SHAPES:
        return implied
    return "triangle"


def apply_prompt_traits(appearance: dict, text: str) -> dict:
    """
    Ground silhouette enums in the kid's words so practice chips always show up
    (LLM can otherwise keep medium eyes / same ribbon for every tail cue).
    """
    text = (text or "").strip()
    if not text:
        return appearance
    out = dict(appearance)
    digest = _digest(text, str(appearance.get("name") or ""))
    changed = False

    if re.search(
        r"肥美|圆圆|圆滚|胖乎|胖胖|鼓鼓|圆滚滚|身子圆|身体圆|胖墩|"
        r"细长|瘦瘦|细细|苗条|瘦长|身子细|身体细|纤细|修长|狭长",
        text,
    ):
        out["body_shape"] = _infer_body_shape(text, digest)
        changed = True

    if re.search(r"大鳍|宽鳍|鳍很大|大大的鳍|很大的鳍|鳍宽|扇形鳍", text) or (
        re.search(r"鳍", text) and re.search(r"大|宽|扇", text)
    ):
        out["fin_size"] = "large"
        changed = True
    elif re.search(r"小鳍|鳍很小|小小的鳍|很小的鳍|鳍窄", text) or (
        re.search(r"鳍", text) and re.search(r"小|窄", text)
    ):
        out["fin_size"] = "small"
        changed = True

    if re.search(r"飘带|丝带|飘飘|飘逸.*尾|纱", text):
        out["tail_shape"] = "ribbon"
        changed = True
    elif re.search(r"分叉|叉尾|双叉|燕尾|分叉尾巴", text):
        out["tail_shape"] = "forked"
        changed = True
    elif re.search(r"月牙|弯弯|弯尾|新月", text):
        out["tail_shape"] = "crescent"
        changed = True
    elif re.search(r"扇形|扇尾|孔雀", text):
        out["tail_shape"] = "fan"
        changed = True
    elif re.search(r"三角|尖尾|超长|特别长|好长|长长的尾巴|尾巴很长|长尾巴", text):
        # Long/pointed without 飘带 → triangle so it reads different from ribbon.
        out["tail_shape"] = "triangle"
        changed = True

    if re.search(r"长长|很长|超长|飘逸|飘飘|长尾巴|尾巴很长|长尾", text) or (
        re.search(r"尾巴", text) and re.search(r"长", text)
    ):
        out["tail_length"] = "long"
        changed = True
    elif re.search(r"短短|很短|短尾巴|尾巴很短|短尾", text) or (
        re.search(r"尾巴", text) and re.search(r"短", text)
    ):
        out["tail_length"] = "short"
        changed = True

    if re.search(r"眼睛大大|大眼睛|眼睛很大|大眼", text) or (
        re.search(r"眼睛", text) and re.search(r"大", text)
    ):
        out["eye_size"] = "big"
        changed = True
    elif re.search(r"小眼睛|眼睛小小|眯眯眼", text) or (
        re.search(r"眼睛", text) and re.search(r"小", text)
    ):
        out["eye_size"] = "small"
        changed = True

    if re.search(r"闪|耀|光芒|发光|闪亮|星光|闪光|会亮|亮晶晶|发着\S{0,4}光", text):
        out["sparkle"] = True
        out["pattern"] = "glow"
        changed = True

    if re.search(r"爱心|心形|红心", text):
        out["belly"] = "heart"
        changed = True
    elif re.search(r"肚子.*斑|肚皮.*点|雀斑|小点点", text):
        out["belly"] = "freckles"
        changed = True
    elif re.search(r"肚子.*纹|肚皮.*纹|腹纹", text):
        out["belly"] = "stripe"
        changed = True

    if re.search(r"半透明|透明|水母|果冻|通透", text):
        out["skin"] = "soft"
        changed = True
    elif re.search(r"亮亮|油亮|反光|金属|闪亮的皮肤|亮皮", text):
        out["skin"] = "shiny"
        changed = True

    if re.search(r"吐泡泡|泡泡", text):
        out["accessory"] = "bubble"
        changed = True
    elif re.search(r"珍珠", text):
        out["accessory"] = "pearl"
        changed = True

    if not changed:
        return appearance

    morph = build_morph(
        body_shape=out.get("body_shape") or "round",
        tail_length=out.get("tail_length") or "medium",
        fin_size=out.get("fin_size") or "medium",
        text=text,
        digest=digest,
    )
    out.update(morph)
    return out


def _infer_crest(text: str, digest: str) -> str:
    # Only when the kid asked — never random hats on every fish.
    del digest  # reserved for future weighted picks
    if re.search(r"小角|犄角|独角|头上有角|头上.*角", text):
        return "horn"
    if re.search(r"胡须|触须|须须", text):
        return "whiskers"
    if re.search(r"触角|天线|灯笼杆", text):
        return "antenna"
    if re.search(r"鬃|流苏|额毛|刘海", text):
        return "fringe"
    return "none"


def _infer_eye_size(text: str, digest: str) -> str:
    if re.search(r"眼睛大大|大眼睛|眼睛很大|大眼", text):
        return "big"
    if re.search(r"小眼睛|眼睛小小|眯眯眼", text):
        return "small"
    if re.search(r"眼睛", text) and re.search(r"大", text):
        return "big"
    if re.search(r"眼睛", text) and re.search(r"小", text):
        return "small"
    del digest
    return "medium"


def _infer_dorsal(text: str, digest: str) -> str:
    # Default none — random triangular "sail" looked like a paper plane on every fish.
    del digest
    if re.search(r"高鳍|背鳍很高|背上高鳍|高高的背鳍|帆一样", text):
        return "tall"
    if re.search(r"背鳍|背上.*鳍", text):
        return "small"
    return "none"


def _infer_belly(text: str, digest: str) -> str:
    if re.search(r"爱心|心形|红心", text):
        return "heart"
    if re.search(r"肚子.*斑|肚皮.*点|雀斑|小点点", text):
        return "freckles"
    if re.search(r"肚子.*纹|肚皮.*纹|腹纹", text):
        return "stripe"
    del digest
    return "plain"


def _infer_skin(text: str, digest: str) -> str:
    if re.search(r"半透明|透明|水母|果冻|通透", text):
        return "soft"
    if re.search(r"亮亮|油亮|反光|金属|闪亮的皮肤|亮皮", text):
        return "shiny"
    del digest
    return "solid"


def _infer_species(text: str, digest: str) -> str:
    if re.search(r"鳐|扁|翅膀|翼|飞毯", text):
        return "sparkray"
    if re.search(r"灯笼|钓鱼|吊灯|提灯|安康", text):
        return "lantern"
    if re.search(r"壳|贝壳|硬壳|盔甲|扇贝", text):
        return "shellfin"
    if re.search(r"泡泡|圆鼓鼓|水母|果冻|鼓鼓", text):
        return "bubbler"
    if re.search(r"小鱼|流线|梭子|带鱼|鳗鱼", text):
        return "tidekit"
    del digest
    implied = _implied_from_creature_name(text).get("species")
    if implied in SPECIES:
        return implied
    return "tidekit"


# Traits that actually change the pond silhouette / paint.
_VISUAL_CUE_RE = re.compile(
    r"颜色|橙|橘|红|蓝|绿|粉|金|紫|黄|青|白|黑|灰|彩虹|"
    r"尾巴|尾鳍|鳍|细长|肥美|圆滚|圆圆|胖|瘦|长长|短短|超长|飘带|分叉|扇形|月牙|"
    r"闪|发光|闪亮|亮光|反光|星光|半透明|透明|爱心|大眼睛|小眼睛|条纹|斑点|雀斑|花纹|"
    r"壳|泡泡|珍珠|珊瑚|角|须|鬃|流线|宽翼|提灯|水母|翅膀|翼|灯|硬壳|果冻|鼓鼓|身子|"
    r"带鱼|鳗鱼|黄鳝|泥鳅|河豚|金鱼|魔鬼鱼|鳐鱼"
)

_GENERIC_FISH_RE = re.compile(
    r"^(叫)?"
    r"(做)?"
    r"(一)?"
    r"(条|只)?"
    r"(普通的?)?"
    r"(小)?"
    r"鱼$"
)


def _prompt_text(who: str, detail: str) -> str:
    text = (detail or "").strip()
    who = (who or "").strip()
    if not text:
        return who or "一条小鱼"
    if who and who not in text and who not in {"小生物", "小浪花", "无名小生物"}:
        return f"叫{who}，{text}"
    return text


def _creature_name(who: str, detail: str) -> str:
    """Prefer 叫X / 一条X over filler who labels."""
    detail = (detail or "").strip()
    who = (who or "").strip()
    named = re.search(r"叫\s*([^\s，,。！?]{1,10})", detail)
    if named:
        return named.group(1).strip()
    one = re.search(r"一[条只]([^\s，,。！?]{1,10})", detail)
    if one:
        return one.group(1).strip()
    if who and who not in {"小生物", "小浪花", "无名小生物"}:
        return who
    return who or "小生物"


def is_vague_description(who: str, detail: str) -> bool:
    """
    Empty / 「一条小鱼」/ name-only with no visual cues → fixed simplest fish.
    Creature nouns like「带鱼」count as shape cues (slim) — not vague.
    """
    text = (detail or "").strip()
    who = (who or "").strip()
    joined = f"{detail} {who}".strip()
    if not text and not who:
        return True
    if not text:
        # Empty description: only a filler who → vague; a shape-name who still counts.
        if who in {"小生物", "小浪花", "无名小生物", "普通小鱼"}:
            return True
        if _implied_from_creature_name(who) or _VISUAL_CUE_RE.search(who):
            return False
        return True
    compact = re.sub(r"[\s，,。！!？?、．.]", "", text)
    if not compact:
        return True
    if _implied_from_creature_name(joined) or _VISUAL_CUE_RE.search(joined):
        return False
    if _GENERIC_FISH_RE.match(compact):
        return True
    if compact in {"鱼", "小鱼", "一条鱼", "一条小鱼", "做一条鱼", "普通小鱼", "做个鱼"}:
        return True
    # Short chatter with no shape-implying noun — plain fish.
    if len(compact) <= 12:
        return True
    return False


def clarity_breakdown(
    who: str, where: str, doing: str, detail: str
) -> dict[str, object]:
    """
    「说清楚分」0–100 + kid-facing reasons (评分依据).
    Outside shape description drives the score — pond-visible traits.
    """
    del where, doing
    if is_vague_description(who, detail):
        return {
            "score": 12,
            "reasons": [
                "指令太模糊，几乎没写出看得见的外形",
                "试试加颜色、身子胖瘦或尾巴长短",
            ],
        }
    text = (detail or "").strip() or (who or "").strip()
    if len(text) < 2:
        return {
            "score": 12,
            "reasons": ["写得太短，AI 猜不出你想要什么样"],
        }

    score = 38
    reasons: list[str] = ["已经写出具体外形，不是「做一条鱼」那种空指令"]

    length_bonus = min(28, max(0, len(text) // 2))
    score += length_bonus
    if length_bonus >= 16:
        reasons.append("描述比较完整，细节够多")
    elif length_bonus >= 8:
        reasons.append("描述有一定长度，比一两个词清楚")

    if re.search(r"[的了着过]", text):
        score += 4
        reasons.append("用了连接词，句子更完整")

    if _find_color(text):
        score += 6
        reasons.append("写了颜色，池子里能对上")

    if re.search(r"闪|耀|光|亮|星", text):
        score += 4
        reasons.append("写了发光/闪亮，外形更特别")

    if re.search(r"叫\S{1,8}", text):
        score += 4
        reasons.append("给它起了名字")

    shape_hits = re.findall(
        r"尾巴|鳍|圆|胖|瘦|细长|肥美|长长|短短|角|须|眼睛|背鳍|爱心|透明|分叉|扇|飘带|带鱼|鳗鱼|河豚",
        text,
    )
    if shape_hits:
        score += min(16, len(shape_hits) * 3)
        # Dedupe while keeping order for display
        seen: set[str] = set()
        labels: list[str] = []
        for h in shape_hits:
            if h not in seen:
                seen.add(h)
                labels.append(h)
        reasons.append("外形线索：" + "、".join(labels[:6]))

    return {
        "score": max(0, min(100, score)),
        "reasons": reasons[:6],
    }


def clarity_score(who: str, where: str, doing: str, detail: str) -> int:
    return int(clarity_breakdown(who, where, doing, detail)["score"])


def clarity_reasons_from_prompt(prompt_text: str) -> list[str]:
    """Rebuild reasons for older pond rows that never stored them."""
    raw = (prompt_text or "").split("【为什么选这只】", 1)[0].strip()
    if not raw:
        return ["当时没有留下指令记录"]
    breakdown = clarity_breakdown("", "", "", raw)
    return list(breakdown["reasons"])  # type: ignore[arg-type]


def build_appearance(who: str, where: str, doing: str, detail: str) -> dict:
    if is_vague_description(who, detail):
        app = vague_appearance()
        label = _creature_name(who, detail)
        if label and label not in {"小生物", "小浪花", "无名小生物"}:
            app["name"] = label
        return app

    digest = _digest(who, where, doing, detail)
    # Prefer freeform description; where/doing no longer drive the silhouette.
    shape_text = f"{detail} {who}".strip()
    implied = _implied_from_creature_name(shape_text)
    body, fin, glow_color, color_cues = _resolve_colors(shape_text, implied)
    wrote_color = bool(color_cues) or bool(_color_hits(shape_text))

    sparkle = bool(re.search(r"闪|耀|光芒|发光|闪亮|星光|闪光", detail + who))
    # Only treat 光/亮/星 as glow when clearly about shine, not e.g. leftover filler.
    wants_glow = sparkle or bool(re.search(r"发光|闪亮|会亮|亮晶晶|发着\S{0,4}光", detail))

    if wants_glow:
        pattern = "glow"
        accessory = "none"
    elif re.search(r"珍珠", detail):
        pattern = "dots"
        accessory = "pearl"
    elif re.search(r"珊瑚", detail):
        pattern = "scales"
        accessory = "coral"
    elif re.search(r"壳|贝", detail):
        pattern = "scales"
        accessory = "shell"
    elif re.search(r"泡泡", detail):
        pattern = "dots"
        accessory = "bubble"
    elif re.search(r"皇冠|小皇冠|王冠", detail):
        pattern = "dots"
        accessory = "crown"
    elif re.search(r"条纹", detail):
        pattern = "stripes"
        accessory = "none"
    elif re.search(r"斑点|小点点|点点", detail):
        pattern = "dots"
        accessory = "none"
    else:
        pattern = "scales"
        accessory = "none"

    # Motion stays calm unless the kid described swimming — fillers like「慢慢游」don't count.
    motion_text = detail
    if re.search(r"转|圈", motion_text):
        motion = "circle"
    elif re.search(r"追|快|冲", motion_text):
        motion = "dash"
    elif re.search(r"扭|折", motion_text):
        motion = "zigzag"
    else:
        motion = "drift"

    species = _infer_species(shape_text, digest)
    size = 0.9
    speed = 0.65
    if sparkle:
        size = 1.05
        speed = 0.85

    tail_length = _infer_tail_length(shape_text, digest)
    body_shape = _infer_body_shape(shape_text, digest)
    fin_size = _infer_fin_size(shape_text, digest)
    tail_shape = _infer_tail_shape(shape_text, digest)
    crest = _infer_crest(shape_text, digest)
    eye_size = _infer_eye_size(shape_text, digest)
    dorsal = _infer_dorsal(shape_text, digest)
    belly = _infer_belly(shape_text, digest)
    skin = _infer_skin(shape_text, digest)

    # Only cues grounded in the kid's words / known creature nouns — never random invent.
    cues: list[str] = []
    cues.extend(color_cues)
    if (sparkle or wants_glow) and not any("光" in c for c in color_cues):
        cues.append("会发光")
    if accessory != "none":
        cues.append(accessory)
    _TAIL_CUE = {"short": "短尾巴", "long": "长尾巴"}
    if tail_length in _TAIL_CUE:
        cues.append(_TAIL_CUE[tail_length])
    _SHAPE_CUE = {
        "ribbon": "飘带尾",
        "fan": "扇形尾",
        "crescent": "月牙尾",
        "forked": "分叉尾",
    }
    if tail_shape in _SHAPE_CUE:
        cues.append(_SHAPE_CUE[tail_shape])
    _BODY_CUE = {"slim": "细长", "plump": "肥美"}
    if body_shape in _BODY_CUE:
        cues.append(_BODY_CUE[body_shape])
    _FIN_CUE = {"small": "小鳍", "large": "大鳍"}
    if fin_size in _FIN_CUE:
        cues.append(_FIN_CUE[fin_size])
    if crest != "none":
        cues.append(crest)
    if eye_size == "big":
        cues.append("大眼睛")
    if dorsal == "tall":
        cues.append("高背鳍")
    if belly != "plain":
        cues.append(belly)
    if skin != "solid":
        cues.append(skin)
    if implied:
        cues.append("像这种鱼的外形")

    morph = build_morph(
        body_shape=body_shape,
        tail_length=tail_length,
        fin_size=fin_size,
        text=shape_text,
        digest=digest,
    )

    return {
        "species": species,
        "body_color": body,
        "fin_color": fin,
        "glow_color": glow_color,
        "pattern": pattern,
        "accessory": accessory,
        "motion": motion,
        "size": round(size, 2),
        "speed": round(speed, 2),
        "sparkle": sparkle,
        "tail_length": tail_length,
        "body_shape": body_shape,
        "fin_size": fin_size,
        "tail_shape": tail_shape,
        "crest": crest,
        "eye_size": eye_size,
        "dorsal": dorsal,
        "belly": belly,
        "skin": skin,
        "aspect": morph["aspect"],
        "girth": morph["girth"],
        "tail_span": morph["tail_span"],
        "fin_span": morph["fin_span"],
        "name": _creature_name(who, detail),
        "visual_cues": cues,
    }


def vague_appearance() -> dict:
    return {
        "species": "tidekit",
        "body_color": "#9aa3a7",
        "fin_color": "#c5cbce",
        "glow_color": "#c5cbce",
        "pattern": "scales",
        "accessory": "none",
        "motion": "drift",
        "size": 0.9,
        "speed": 0.6,
        "sparkle": False,
        "tail_length": "medium",
        "body_shape": "round",
        "fin_size": "medium",
        "tail_shape": "triangle",
        "crest": "none",
        "eye_size": "medium",
        "dorsal": "none",
        "belly": "plain",
        "skin": "solid",
        "aspect": 1.0,
        "girth": 1.0,
        "tail_span": 1.0,
        "fin_span": 1.0,
        "name": "普通小鱼",
        "visual_cues": [],
    }


def _fill_missing_morph(appearance: dict, detail: str) -> dict:
    """Ensure continuous morph floats exist after LLM merge."""
    digest = _digest(detail, appearance.get("name", ""))
    morph = build_morph(
        body_shape=appearance.get("body_shape") or "round",
        tail_length=appearance.get("tail_length") or "medium",
        fin_size=appearance.get("fin_size") or "medium",
        text=detail or appearance.get("name") or "",
        digest=digest,
    )
    out = dict(appearance)
    for key, value in morph.items():
        if not isinstance(out.get(key), (int, float)):
            out[key] = value
    return out


def generate_creature_bundle(who: str, where: str, doing: str, detail: str) -> dict:
    from app.services.creature_llm import creature_gen_mode, enhance_appearance_with_llm
    from app.services.llm import llm_configured

    who = who.strip()
    where = where.strip() or "潮汐池"
    doing = doing.strip() or "慢慢游"
    detail = detail.strip()  # never invent filler like「一点亮光」

    vague = is_vague_description(who, detail)
    mock_appearance = build_appearance(who, where, doing, detail)

    # LLM-first: neutral canvas so the model isn't fighting random mock invents.
    llm_source = None
    llm_clarity: dict[str, object] | None = None
    if creature_gen_mode() == "llm" and llm_configured():
        canvas = vague_appearance()
        canvas["name"] = _creature_name(who, detail) or "小生物"
        appearance, llm_source, llm_clarity = enhance_appearance_with_llm(
            who=who or canvas["name"],
            where=where,
            doing=doing,
            detail=detail,
            base=canvas,
        )
        if llm_source:
            appearance = _fill_missing_morph(appearance, detail)
            # Ground colors + chip traits in kid text so LLM cannot mute practice tags.
            appearance = apply_prompt_colors(appearance, f"{detail} {who}".strip())
            appearance = apply_prompt_traits(appearance, f"{detail} {who}".strip())
        else:
            appearance = mock_appearance
    else:
        appearance = mock_appearance
        # Keep mock path consistent with the same grounding (idempotent for rules).
        appearance = apply_prompt_traits(appearance, f"{detail} {who}".strip())

    # Prefer model score; fall back to local rules if LLM skipped/failed.
    if llm_clarity and isinstance(llm_clarity.get("score"), int):
        score = int(llm_clarity["score"])
        clarity_reasons = list(llm_clarity.get("reasons") or [])  # type: ignore[arg-type]
    else:
        breakdown = clarity_breakdown(who, where, doing, detail)
        score = int(breakdown["score"])
        clarity_reasons = list(breakdown["reasons"])  # type: ignore[arg-type]
    specific_prompt = _prompt_text(who or appearance.get("name", ""), detail)

    cues = appearance.get("visual_cues") or []
    if isinstance(cues, list) and cues:
        heard_txt = "、".join(str(c) for c in cues[:8])
    elif vague and not llm_source:
        heard_txt = ""
    else:
        heard = []
        if _find_color(detail) or _find_color(f"{who}{detail}"):
            heard.append("颜色")
        if appearance.get("sparkle") or appearance.get("pattern") == "glow":
            heard.append("发光/闪耀")
        if appearance.get("tail_length") in ("short", "long") or appearance.get(
            "tail_shape"
        ) not in (None, "triangle"):
            heard.append("尾巴")
        if appearance.get("body_shape") in ("slim", "plump"):
            heard.append("身子胖瘦")
        if appearance.get("fin_size") in ("small", "large"):
            heard.append("鳍")
        heard_txt = "、".join(heard)

    if vague and appearance.get("body_color") == "#9aa3a7" and appearance.get(
        "body_shape"
    ) in (None, "round"):
        specific_output = (
            "指令太模糊，只能画出一条最普通的小鱼。"
            "试试写颜色、身子胖瘦或尾巴长短。"
        )
    elif heard_txt:
        specific_output = (
            f"AI 听懂了你的外形描述，用上了{heard_txt}——"
            f"于是游进潮汐池的是「{appearance.get('name') or who or '小生物'}」。"
        )
    else:
        specific_output = (
            f"AI 根据你的描述画出了「{appearance.get('name') or who or '小生物'}」。"
        )
    bio = appearance.get("bio")
    if isinstance(bio, str) and bio:
        specific_output = f"{specific_output}\n小档案：{bio}"

    return {
        "appearance": appearance,
        "clarity_score": score,
        "clarity_reasons": clarity_reasons,
        "comparison": {
            "vague_prompt": VAGUE_PROMPT,
            "vague_output": VAGUE_OUTPUT,
            "vague_appearance": vague_appearance(),
            "specific_prompt": specific_prompt,
            "specific_output": specific_output,
        },
        "prompt_text": specific_prompt,
        "gen_source": llm_source or "mock",
    }
