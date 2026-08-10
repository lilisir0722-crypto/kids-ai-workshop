"""OpenAI-compatible chat client for LLM creature generation."""

from __future__ import annotations

import json
import os
import re
from typing import Any, Literal

import httpx

ModelTier = Literal["flash", "pro"]

_FLASH = "deepseek-v4-flash"
_PRO = "deepseek-v4-pro"

_ALIASES = {
    "flash": _FLASH,
    "pro": _PRO,
    "deepseek-v4-flash": _FLASH,
    "deepseek-v4-pro": _PRO,
    # Legacy DeepSeek IDs (retire 2026-07-24) → flash
    "deepseek-chat": _FLASH,
    "deepseek-reasoner": _FLASH,
}


def _base() -> str:
    return os.getenv("LLM_API_BASE", "").rstrip("/")


def _key() -> str:
    return os.getenv("LLM_API_KEY", "")


def _timeout() -> float:
    return float(os.getenv("LLM_TIMEOUT", "35"))


def llm_configured() -> bool:
    return bool(_base() and _key())


def llm_model_setting() -> str:
    """Raw LLM_MODEL env (default flash for this product)."""
    return (os.getenv("LLM_MODEL") or "flash").strip() or "flash"


def resolve_model(tier: ModelTier | None = None) -> str:
    """
    Pick the API model id.

    Default / auto / flash → deepseek-v4-flash.
    Explicit pro pin still works via LLM_MODEL=pro.
    """
    setting = llm_model_setting().lower()
    if setting in _ALIASES:
        return _ALIASES[setting]
    if setting not in ("auto", ""):
        return setting  # custom / gateway id

    _ = tier
    return (os.getenv("LLM_MODEL_FLASH") or _FLASH).strip() or _FLASH


def chat_json(
    system: str,
    user: str,
    *,
    tier: ModelTier | None = None,
    model: str | None = None,
    max_tokens: int = 700,
) -> dict[str, Any] | None:
    """Return parsed JSON object from model, or None on failure."""
    if not llm_configured():
        return None
    chosen = model or resolve_model(tier)
    try:
        with httpx.Client(timeout=_timeout()) as client:
            r = client.post(
                f"{_base()}/chat/completions",
                headers={
                    "Authorization": f"Bearer {_key()}",
                    "Content-Type": "application/json",
                },
                json={
                    "model": chosen,
                    "temperature": 0.25,
                    "max_tokens": max_tokens,
                    "messages": [
                        {"role": "system", "content": system},
                        {"role": "user", "content": user},
                    ],
                    "response_format": {"type": "json_object"},
                    # V4 defaults to thinking; empty content + reasoning_content otherwise.
                    "thinking": {"type": "disabled"},
                },
            )
            r.raise_for_status()
            message = r.json()["choices"][0]["message"]
            content = message.get("content") or ""
            if not str(content).strip():
                # Last resort if gateway ignored thinking=disabled.
                content = message.get("reasoning_content") or ""
            return _extract_json(str(content))
    except Exception:
        return None


def _extract_json(text: str) -> dict[str, Any] | None:
    text = (text or "").strip()
    if not text:
        return None
    try:
        data = json.loads(text)
        return data if isinstance(data, dict) else None
    except json.JSONDecodeError:
        match = re.search(r"\{[\s\S]*\}", text)
        if not match:
            return None
        try:
            data = json.loads(match.group(0))
            return data if isinstance(data, dict) else None
        except json.JSONDecodeError:
            return None
