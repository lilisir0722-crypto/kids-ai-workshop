from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import select

from app.db import Base, SessionLocal, engine
from app.models import Child, Family
from app.routers.generate import router as generate_router
from app.routers.lessons import router as lessons_router
from app.routers.sessions import router as sessions_router
from app.routers.works import router as works_router


def seed() -> None:
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        if db.scalars(select(Child)).first() is None:
            fam = Family(parent_name="体验家长")
            db.add(fam)
            db.flush()
            db.add(Child(family_id=fam.id, display_name="乐乐"))
            db.commit()
    finally:
        db.close()


@asynccontextmanager
async def lifespan(_app: FastAPI):
    seed()
    yield


app = FastAPI(title="Kids AI Workshop API", version="0.1.0", lifespan=lifespan)

app.include_router(lessons_router)
app.include_router(sessions_router)
app.include_router(generate_router)
app.include_router(works_router)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health():
    return {"ok": True}
