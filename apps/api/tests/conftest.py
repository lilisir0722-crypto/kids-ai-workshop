import os
from pathlib import Path

TEST_DB = Path(__file__).resolve().parent / "test.db"
if TEST_DB.exists():
    TEST_DB.unlink()
os.environ["DATABASE_URL"] = f"sqlite:///{TEST_DB}"

import pytest
from fastapi.testclient import TestClient

from app.db import Base, SessionLocal, engine
from app.main import app, seed


@pytest.fixture()
def client():
    Base.metadata.drop_all(bind=engine)
    seed()
    with TestClient(app) as c:
        yield c
    SessionLocal().close()
