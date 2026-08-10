import json
import os
import uuid
from contextlib import asynccontextmanager
from datetime import datetime

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy import func, select

from app.env_load import load_api_env

load_api_env()

from app.db import Base, SessionLocal, engine
from app.models import Child, Creature, Family
from app.routers.auth import router as auth_router
from app.routers.generate import router as generate_router
from app.routers.leads import router as leads_router
from app.routers.lessons import router as lessons_router
from app.routers.pond import router as pond_router
from app.routers.sessions import router as sessions_router
from app.routers.tts import router as tts_router
from app.routers.works import router as works_router
from app.services.creature_gen import generate_creature_bundle
from app.services.llm import llm_configured
from app.services.rate_limit import limit_global


SEED_CREATURES = [
    ("阿果", "橙斑小豚", "喜欢暖沙子", "慢慢转圈", "背上有三颗橙点"),
    ("小鹿", "青壳贝贝", "灯塔阴影里", "追泡泡", "壳边会反光"),
    ("豆豆", "星灯鳐", "浅水光斑下", "滑过水面", "尾巴尖亮一下"),
    ("米米", "泡泡冠", "珊瑚石旁", "吐小泡泡", "头顶一顶泡泡冠"),
    ("凯凯", "潮汐猫鱼", "灵感岛湾", "折线游", "胡须一样的鳍"),
]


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

        seed_count = db.scalar(
            select(func.count()).select_from(Creature).where(Creature.is_seed == 1)
        ) or 0
        if seed_count == 0:
            for owner, who, where, doing, detail in SEED_CREATURES:
                bundle = generate_creature_bundle(who, where, doing, detail)
                appearance = dict(bundle["appearance"])
                if bundle.get("clarity_reasons"):
                    appearance["clarity_reasons"] = bundle["clarity_reasons"]
                db.add(
                    Creature(
                        id=str(uuid.uuid4()),
                        child_id=None,
                        lesson_id="lesson_01",
                        owner_name=owner,
                        name=appearance["name"],
                        appearance_json=json.dumps(appearance, ensure_ascii=False),
                        clarity_score=bundle["clarity_score"],
                        prompt_text=bundle["prompt_text"],
                        is_seed=1,
                        created_at=datetime.utcnow(),
                    )
                )
            db.commit()
    finally:
        db.close()


@asynccontextmanager
async def lifespan(_app: FastAPI):
    seed()
    yield


app = FastAPI(title="Kids AI Workshop API", version="0.2.0", lifespan=lifespan)

app.include_router(auth_router)
app.include_router(leads_router)
app.include_router(lessons_router)
app.include_router(sessions_router)
app.include_router(generate_router)
app.include_router(pond_router)
app.include_router(works_router)
app.include_router(tts_router)

_default_origins = [
    "http://localhost:3100",
    "http://127.0.0.1:3100",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]
_extra = [
    o.strip()
    for o in os.getenv("CORS_ORIGINS", "").split(",")
    if o.strip()
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=_default_origins + _extra,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def rate_limit_middleware(request: Request, call_next):
    if request.url.path not in {"/health", "/docs", "/openapi.json", "/redoc"}:
        try:
            limit_global(request)
        except HTTPException as exc:
            if exc.status_code == 429:
                return JSONResponse(
                    status_code=429,
                    content={"detail": exc.detail},
                    headers=dict(exc.headers or {}),
                )
            raise
    return await call_next(request)


@app.get("/health")
def health():
    from app.services.llm import llm_model_setting, resolve_model

    mode = os.getenv("CREATURE_GEN_MODE", "llm")
    configured = llm_configured()
    reason = None
    if mode == "llm" and not configured:
        reason = "LLM_API_KEY or LLM_API_BASE missing — using mock fallback"
    setting = llm_model_setting()
    flash_id = (os.getenv("LLM_MODEL_FLASH") or "deepseek-v4-flash").strip()
    pro_id = (os.getenv("LLM_MODEL_PRO") or "deepseek-v4-pro").strip()
    return {
        "ok": True,
        "creature_gen_mode": mode,
        "llm_configured": configured,
        "llm_model": setting,
        "llm_model_flash": flash_id,
        "llm_model_pro": pro_id,
        "llm_model_resolved_flash": resolve_model("flash"),
        "llm_model_resolved_pro": resolve_model("pro"),
        "llm_note": reason,
    }
