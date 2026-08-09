BLOCKLIST = ["打仗", "流血", "杀死", "色情", "自杀", "毒品"]


def check_text(*parts: str) -> str | None:
    text = " ".join(parts)
    for w in BLOCKLIST:
        if w in text:
            return w
    return None
