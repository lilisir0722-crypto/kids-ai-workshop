import os
import re

STORY_GEN_MODE = os.getenv("STORY_GEN_MODE", "mock")

VAGUE_PROMPT = "做个故事"
VAGUE_OUTPUT = (
    "很久很久以前，有一个人在某个地方做了一件事。\n"
    "然后……就这样。\n"
    "（AI 只好瞎猜，因为你没说清楚。）"
)


def _cover_art(who: str, where: str, detail: str) -> str:
    blob = f"{who}{where}{detail}".lower()
    rules = [
        (r"狐|狐狸|fox", "fox"),
        (r"龙|dragon", "dragon"),
        (r"猫|kitten|cat", "cat"),
        (r"熊|bear", "bear"),
        (r"贝壳|shell|海|沙滩|灯塔|岛", "island"),
        (r"卡|信|光|星", "card"),
        (r"机|器人|robot", "robot"),
    ]
    for pattern, key in rules:
        if re.search(pattern, blob):
            return key
    return "island"


def generate_story_bundle(who: str, where: str, doing: str, detail: str) -> dict:
    """Story pages + vague/specific comparison + cover art key (mock for MVP)."""
    if STORY_GEN_MODE != "mock":
        pass

    who = who.strip() or "小主角"
    where = where.strip() or "灵感岛"
    doing = doing.strip() or "开始冒险"
    detail = detail.strip() or "一件会发光的小东西"

    specific_prompt = f"{who}在{where}{doing}，特别的是：{detail}"
    art = _cover_art(who, where, detail)

    pages = [
        {
            "title": "封面",
            "mood": "cover",
            "art": art,
            "body": (
                f"《{who}的秘密》\n"
                f"地点：{where}\n"
                f"今日任务：{doing}\n"
                f"特别之处：{detail}"
            ),
        },
        {
            "title": "出发",
            "mood": "start",
            "art": art,
            "body": (
                f"清晨，{where}吹着咸咸的风。\n"
                f"{who}背起小背包，心里念着：「今天一定要把这件事做成——{doing}。」\n"
                f"路旁的贝壳沙沙响，好像在给{who}加油。"
            ),
        },
        {
            "title": "惊喜",
            "mood": "wonder",
            "art": art,
            "body": (
                f"忽然，{who}停住了脚步。\n"
                f"眼前出现了——{detail}！\n"
                f"光一点点亮起来，把周围照得暖暖的。"
                f"{who}忍不住笑出声：「原来给 AI 说清楚，它才写得像我想的。」"
            ),
        },
        {
            "title": "结尾",
            "mood": "end",
            "art": art,
            "body": (
                f"{who}把今天的本领记在心里：指令越具体，AI 越懂你。\n"
                f"回家路上，{who}继续{doing}，把{detail}轻轻收好。\n"
                f"灵感岛的灯塔眨了眨眼，像在说：明天见。"
            ),
        },
    ]

    return {
        "pages": pages,
        "comparison": {
            "vague_prompt": VAGUE_PROMPT,
            "vague_output": VAGUE_OUTPUT,
            "specific_prompt": specific_prompt,
            "specific_output": (
                f"AI 听懂了：主角是{who}，场景在{where}，"
                f"正在{doing}，还抓住了「{detail}」这个细节——"
                f"于是写出了右边这本故事书。"
            ),
        },
        "cover_art": art,
    }


def generate_story_pages(who: str, where: str, doing: str, detail: str) -> list[dict]:
    """Backward-compatible helper used by older callers/tests."""
    return generate_story_bundle(who, where, doing, detail)["pages"]
