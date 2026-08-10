"""Microsoft Edge online neural TTS (no Azure key)."""

from __future__ import annotations

import hashlib
import os
import re
from pathlib import Path

import edge_tts

# Kid-friendly Mandarin neural voice
DEFAULT_VOICE = os.getenv("TTS_VOICE", "zh-CN-XiaoxiaoNeural")
CACHE_DIR = Path(__file__).resolve().parent.parent.parent / ".tts_cache"

# Spoken forms so TTS does not read "AI" as one English syllable.
_PRONOUNCE = [
    (re.compile(r"\bAI\b"), "诶艾"),
    (re.compile(r"A\.I\."), "诶艾"),
    (re.compile(r"A/I"), "诶艾"),
]


def pronounce_for_speech(text: str) -> str:
    out = (text or "").strip()
    if not out:
        return ""
    for pattern, repl in _PRONOUNCE:
        out = pattern.sub(repl, out)
    # Chinese contexts: 「AI」without word boundaries
    out = out.replace("AI", "诶艾")
    return out


async def synthesize_mp3(text: str, *, voice: str | None = None) -> bytes:
    spoken = pronounce_for_speech(text)
    if not spoken:
        return b""
    voice_id = (voice or DEFAULT_VOICE).strip() or DEFAULT_VOICE
    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    key = hashlib.sha256(f"{voice_id}|{spoken}".encode("utf-8")).hexdigest()
    path = CACHE_DIR / f"{key}.mp3"
    if path.is_file() and path.stat().st_size > 0:
        return path.read_bytes()

    communicate = edge_tts.Communicate(spoken, voice_id)
    chunks: list[bytes] = []
    async for chunk in communicate.stream():
        if chunk["type"] == "audio":
            chunks.append(chunk["data"])
    audio = b"".join(chunks)
    if audio:
        path.write_bytes(audio)
    return audio
