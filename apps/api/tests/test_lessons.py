from app.services.content_loader import load_lesson


def test_lesson_01_has_core_stages():
    lesson = load_lesson("lesson_01")
    assert lesson["id"] == "lesson_01"
    assert lesson["title"]
    assert "teach" in lesson["stages"]
    assert "practice" in lesson["stages"]
    assert "generate" not in lesson["stages"]
    assert lesson["knowledge_point"]
