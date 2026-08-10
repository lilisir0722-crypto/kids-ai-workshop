from app.services.llm import resolve_model


def test_resolve_model_defaults_to_flash(monkeypatch):
    monkeypatch.delenv("LLM_MODEL", raising=False)
    monkeypatch.delenv("LLM_MODEL_FLASH", raising=False)
    assert resolve_model() == "deepseek-v4-flash"
    assert resolve_model("pro") == "deepseek-v4-flash"  # auto/unset ignores tier


def test_resolve_model_auto_is_flash(monkeypatch):
    monkeypatch.setenv("LLM_MODEL", "auto")
    assert resolve_model("flash") == "deepseek-v4-flash"
    assert resolve_model("pro") == "deepseek-v4-flash"


def test_resolve_model_explicit_pro(monkeypatch):
    monkeypatch.setenv("LLM_MODEL", "pro")
    assert resolve_model() == "deepseek-v4-pro"
