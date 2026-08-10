"""In-memory sliding-window rate limits (single-process soft launch)."""

from __future__ import annotations

import os
import threading
import time
from collections import defaultdict, deque

from fastapi import HTTPException, Request


class SlidingWindowLimiter:
    def __init__(self) -> None:
        self._lock = threading.Lock()
        self._hits: dict[str, deque[float]] = defaultdict(deque)

    def hit(self, key: str, *, limit: int, window_sec: float) -> tuple[bool, int]:
        """Record one hit. Returns (allowed, retry_after_seconds)."""
        now = time.monotonic()
        with self._lock:
            bucket = self._hits[key]
            cutoff = now - window_sec
            while bucket and bucket[0] <= cutoff:
                bucket.popleft()
            if len(bucket) >= limit:
                retry = int(window_sec - (now - bucket[0])) + 1
                return False, max(1, retry)
            bucket.append(now)
            return True, 0

    def reset(self) -> None:
        with self._lock:
            self._hits.clear()


_limiter = SlidingWindowLimiter()


def rate_limit_enabled() -> bool:
    raw = (os.getenv("RATE_LIMIT_ENABLED") or "1").strip().lower()
    return raw not in {"0", "false", "off", "no"}


def client_ip(request: Request) -> str:
    forwarded = request.headers.get("x-forwarded-for")
    if forwarded:
        return forwarded.split(",")[0].strip() or "unknown"
    if request.client and request.client.host:
        return request.client.host
    return "unknown"


def enforce(
    request: Request,
    *,
    name: str,
    limit: int,
    window_sec: int,
) -> None:
    if not rate_limit_enabled():
        return
    ok, retry = _limiter.hit(
        f"{name}:{client_ip(request)}",
        limit=limit,
        window_sec=window_sec,
    )
    if not ok:
        raise HTTPException(
            status_code=429,
            detail="请求太频繁，稍后再试",
            headers={"Retry-After": str(retry)},
        )


def reset_rate_limits() -> None:
    _limiter.reset()


# --- Route dependencies (paid endpoints are stricter) ---


def limit_global(request: Request) -> None:
    enforce(request, name="global", limit=120, window_sec=60)


def limit_guest(request: Request) -> None:
    enforce(request, name="auth_guest", limit=10, window_sec=60)


def limit_leads(request: Request) -> None:
    enforce(request, name="leads", limit=5, window_sec=60)


def limit_save_creature(request: Request) -> None:
    enforce(request, name="save_creature", limit=15, window_sec=60)


def limit_generate_creature(request: Request) -> None:
    # Paid LLM path — short burst + hourly ceiling.
    enforce(request, name="gen_creature_min", limit=4, window_sec=60)
    enforce(request, name="gen_creature_hour", limit=20, window_sec=3600)


def limit_generate_story(request: Request) -> None:
    enforce(request, name="gen_story_min", limit=4, window_sec=60)
    enforce(request, name="gen_story_hour", limit=20, window_sec=3600)


def limit_tts(request: Request) -> None:
    # Edge TTS still costs bandwidth/CPU under abuse.
    enforce(request, name="tts_min", limit=8, window_sec=60)
    enforce(request, name="tts_hour", limit=40, window_sec=3600)
