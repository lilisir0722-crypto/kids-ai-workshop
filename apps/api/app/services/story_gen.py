import os

STORY_GEN_MODE = os.getenv("STORY_GEN_MODE", "mock")


def generate_story_pages(who: str, where: str, doing: str, detail: str) -> list[dict]:
    if STORY_GEN_MODE != "mock":
        # Real LLM adapter can be plugged in later; MVP stays mock.
        pass
    return [
        {"title": "开始", "body": f"{who}来到{where}，准备{doing}。"},
        {"title": "发现", "body": f"忽然注意到：{detail}。大家都很惊喜。"},
        {"title": "结尾", "body": f"{who}把这件事记在心里，灵感岛又多了一个小故事。"},
    ]
