"""Load apps/api/.env into process env (no extra dependency)."""

from __future__ import annotations

import os
from pathlib import Path


def load_api_env() -> Path | None:
    """Load apps/api/.env. Non-empty file values fill empty process env."""
    path = Path(__file__).resolve().parent.parent / ".env"
    if not path.is_file():
        return None
    for raw in path.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, _, value = line.partition("=")
        key = key.strip()
        value = value.strip().strip("'").strip('"')
        if not key:
            continue
        existing = os.environ.get(key)
        # Process/Compose/test exports win when already set (non-empty).
        # Fill only missing or empty keys from apps/api/.env.
        if existing is None or (existing == "" and value):
            os.environ[key] = value
    return path
