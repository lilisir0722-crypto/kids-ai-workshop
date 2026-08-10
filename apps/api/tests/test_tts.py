from app.services.tts import pronounce_for_speech


def test_pronounce_ai_as_letters():
    assert "诶艾" in pronounce_for_speech("AI 不会读心")
    assert "诶艾" in pronounce_for_speech("同一 AI，两种说法")
    assert "诶艾" not in pronounce_for_speech("小鱼游泳")
