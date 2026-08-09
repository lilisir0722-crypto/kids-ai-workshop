from __future__ import annotations
import json
from pathlib import Path

CONTENT_DIR = Path(__file__).resolve().parent.parent / "content"


def load_lesson(lesson_id: str) -> dict:
    path = CONTENT_DIR / f"{lesson_id}.json"
    if not path.exists():
        raise FileNotFoundError(lesson_id)
    return json.loads(path.read_text(encoding="utf-8"))


def list_lessons() -> list[dict]:
    lessons = []
    for path in sorted(CONTENT_DIR.glob("lesson_*.json")):
        data = json.loads(path.read_text(encoding="utf-8"))
        lessons.append({
            "id": data["id"],
            "order": data["order"],
            "title": data["title"],
            "free": data.get("free", False),
            "knowledge_point": data["knowledge_point"],
        })
    return sorted(lessons, key=lambda x: x["order"])
