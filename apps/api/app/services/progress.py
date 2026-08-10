STAGE_ORDER = ["teach", "practice", "done"]
STAGE_POINTS = {"teach": 1, "practice": 1}
GENERATE_POINTS = 2


def next_stage(current: str) -> str:
    # Legacy steps removed from the kid path.
    if current in ("generate", "reflect"):
        return "done"
    i = STAGE_ORDER.index(current)
    return STAGE_ORDER[min(i + 1, len(STAGE_ORDER) - 1)]
