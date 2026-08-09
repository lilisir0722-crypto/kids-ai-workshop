STAGE_ORDER = ["teach", "practice", "generate", "reflect", "done"]
STAGE_POINTS = {"teach": 1, "practice": 1, "reflect": 1}


def next_stage(current: str) -> str:
    i = STAGE_ORDER.index(current)
    return STAGE_ORDER[min(i + 1, len(STAGE_ORDER) - 1)]
