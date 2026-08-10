import json
import uuid
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.db import get_db
from app.models import Child, Creature, LessonProgress
from app.services.creature_gen import (
    clarity_reasons_from_prompt,
    generate_creature_bundle,
)
from app.services.progress import GENERATE_POINTS
from app.services.rate_limit import limit_generate_creature, limit_save_creature
from app.services.safety import check_text

router = APIRouter(tags=["pond"])

_PICK_MARK = "【为什么选这只】"


class CreatureGenerateRequest(BaseModel):
    child_id: int = 1
    lesson_id: str = "lesson_01"
    who: str
    where: str
    doing: str
    detail: str


class CreatureSaveRequest(BaseModel):
    child_id: int = 1
    lesson_id: str = "lesson_01"
    who: str
    where: str
    doing: str
    detail: str
    appearance: dict = Field(default_factory=dict)
    clarity_score: int = 0
    clarity_reasons: list[str] = Field(default_factory=list)
    prompt_text: str = ""
    pick_reason: str = ""


def _split_prompt(prompt_text: str) -> tuple[str, str]:
    raw = prompt_text or ""
    if _PICK_MARK in raw:
        prompt, _, reason = raw.partition(_PICK_MARK)
        return prompt.strip(), reason.strip()
    return raw.strip(), ""


def _creature_public(c: Creature) -> dict:
    appearance = json.loads(c.appearance_json)
    stored_reasons = appearance.pop("clarity_reasons", None)
    if isinstance(stored_reasons, list) and stored_reasons:
        reasons = [str(r) for r in stored_reasons if str(r).strip()]
    else:
        reasons = clarity_reasons_from_prompt(c.prompt_text)
    prompt, _pick = _split_prompt(c.prompt_text)
    appearance.pop("pick_reason", None)
    return {
        "id": c.id,
        "name": c.name,
        "owner_name": c.owner_name,
        "child_id": c.child_id,
        "appearance": appearance,
        "clarity_score": c.clarity_score,
        "clarity_reasons": reasons,
        "prompt_text": prompt or c.prompt_text,
        "lesson_id": c.lesson_id,
        "is_seed": bool(c.is_seed),
        "created_at": c.created_at.isoformat() if c.created_at else "",
    }


def _get_or_create_progress(
    db: Session, *, child_id: int, lesson_id: str
) -> LessonProgress:
    progress = db.scalars(
        select(LessonProgress).where(
            LessonProgress.child_id == child_id,
            LessonProgress.lesson_id == lesson_id,
        )
    ).first()
    if progress is None:
        progress = LessonProgress(child_id=child_id, lesson_id=lesson_id)
        db.add(progress)
        db.flush()
    return progress


@router.post("/generate/creature")
def generate_creature(
    body: CreatureGenerateRequest,
    _rl: None = Depends(limit_generate_creature),
):
    blocked = check_text(body.who, body.where, body.doing, body.detail)
    if blocked is not None:
        raise HTTPException(status_code=400, detail=f"blocked word: {blocked}")
    return generate_creature_bundle(body.who, body.where, body.doing, body.detail)


@router.get("/pond")
def list_pond(
    child_id: int | None = None,
    top: int = 20,
    db: Session = Depends(get_db),
):
    """Pond view: viewer's own creatures + clarity-score top N (deduped)."""
    total = db.scalar(select(func.count()).select_from(Creature)) or 0
    top_n = max(1, min(top, 40))

    top_rows = list(
        db.scalars(
            select(Creature)
            .order_by(Creature.clarity_score.desc(), Creature.created_at.desc())
            .limit(top_n)
        ).all()
    )
    mine_rows: list[Creature] = []
    if child_id is not None:
        mine_rows = list(
            db.scalars(
                select(Creature)
                .where(Creature.child_id == child_id)
                .order_by(Creature.created_at.desc())
            ).all()
        )

    seen: set[str] = set()
    merged: list[Creature] = []
    # Own fish first (easy to spot), then fill with top scores.
    for c in mine_rows + top_rows:
        if c.id in seen:
            continue
        seen.add(c.id)
        merged.append(c)

    return {
        "shared": True,
        "total": total,
        "shown": len(merged),
        "top": top_n,
        "child_id": child_id,
        "creatures": [_creature_public(c) for c in merged],
    }


@router.get("/creatures/{creature_id}")
def get_creature(creature_id: str, db: Session = Depends(get_db)):
    c = db.get(Creature, creature_id)
    if c is None:
        raise HTTPException(status_code=404, detail="creature not found")
    progress = None
    if c.child_id is not None:
        progress = db.scalars(
            select(LessonProgress).where(
                LessonProgress.child_id == c.child_id,
                LessonProgress.lesson_id == c.lesson_id,
            )
        ).first()
    data = _creature_public(c)
    data["reflection"] = progress.reflection if progress else ""
    data["knowledge_point"] = "指令越具体，潮汐池里的它越像你想的"
    return data


@router.post("/creatures")
def save_creature(
    body: CreatureSaveRequest,
    db: Session = Depends(get_db),
    _rl: None = Depends(limit_save_creature),
):
    child = db.get(Child, body.child_id)
    if child is None:
        raise HTTPException(status_code=404, detail="child not found")

    blocked = check_text(body.who, body.where, body.doing, body.detail)
    if blocked is not None:
        raise HTTPException(status_code=400, detail=f"blocked word: {blocked}")

    bundle = generate_creature_bundle(body.who, body.where, body.doing, body.detail)
    appearance = dict(body.appearance or bundle["appearance"])
    score = body.clarity_score or bundle["clarity_score"]
    reasons = body.clarity_reasons or list(bundle.get("clarity_reasons") or [])
    if reasons:
        appearance["clarity_reasons"] = reasons
    prompt = body.prompt_text or bundle["prompt_text"]
    if body.pick_reason.strip():
        appearance["pick_reason"] = body.pick_reason.strip()
        if _PICK_MARK not in prompt:
            prompt = f"{prompt}\n{_PICK_MARK}{body.pick_reason.strip()}"
    name = appearance.get("name") or body.who.strip() or "灵感生物"

    existing_count = db.scalar(
        select(func.count())
        .select_from(Creature)
        .where(
            Creature.child_id == body.child_id,
            Creature.lesson_id == body.lesson_id,
            Creature.is_seed == 0,
        )
    ) or 0

    creature = Creature(
        id=str(uuid.uuid4()),
        child_id=body.child_id,
        lesson_id=body.lesson_id,
        owner_name=child.display_name,
        name=name,
        appearance_json=json.dumps(appearance, ensure_ascii=False),
        clarity_score=score,
        prompt_text=prompt,
        is_seed=0,
        created_at=datetime.utcnow(),
    )
    db.add(creature)

    awarded = 0
    if existing_count == 0:
        progress = _get_or_create_progress(
            db, child_id=body.child_id, lesson_id=body.lesson_id
        )
        progress.points_earned += GENERATE_POINTS
        progress.updated_at = datetime.utcnow()
        awarded = GENERATE_POINTS

    db.commit()
    db.refresh(creature)
    return {
        "id": creature.id,
        "points_awarded": awarded,
        "creature": _creature_public(creature),
    }
