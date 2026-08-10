import os
from pathlib import Path

TEST_DB = Path(__file__).resolve().parent / "test.db"
if TEST_DB.exists():
    TEST_DB.unlink()
os.environ["DATABASE_URL"] = f"sqlite:///{TEST_DB}"
# Deterministic appearance rules in tests — do not call a live LLM.
os.environ["CREATURE_GEN_MODE"] = "mock"
os.environ["LLM_API_KEY"] = ""
# Rate limits on by default in app; most tests leave them on. Dedicated
# rate-limit tests reset the buckets. Disable only when a test asks for it.
os.environ["RATE_LIMIT_ENABLED"] = "1"

import pytest
from fastapi.testclient import TestClient

from app.db import Base, SessionLocal, engine
from app.main import app, seed
from app.services.rate_limit import reset_rate_limits

# load_api_env() runs at import; pin mock again so local .env cannot reopen LLM.
os.environ["CREATURE_GEN_MODE"] = "mock"
os.environ["LLM_API_KEY"] = ""


@pytest.fixture()
def client():
    os.environ["CREATURE_GEN_MODE"] = "mock"
    os.environ["LLM_API_KEY"] = ""
    # Keep ordinary API tests free of 429 noise; rate-limit suite turns this on.
    os.environ["RATE_LIMIT_ENABLED"] = "0"
    reset_rate_limits()
    Base.metadata.drop_all(bind=engine)
    seed()
    with TestClient(app) as c:
        yield c
    SessionLocal().close()
    reset_rate_limits()
