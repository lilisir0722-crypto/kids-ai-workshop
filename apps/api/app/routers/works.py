import json
import uuid
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.db import get_db
from app.models import Child, Creature, LessonProgress, Work
from app.schemas import WorkCreateRequest
from app.services.content_loader import load_lesson
from app.services.progress import GENERATE_POINTS

router = APIRouter(tags=["works"])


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


@router.post("/works")
def create_work(body: WorkCreateRequest, db: Session = Depends(get_db)):
    child = db.get(Child, body.child_id)
    if child is None:
        raise HTTPException(status_code=404, detail="child not found")

    existing_count = db.scalar(
        select(func.count())
        .select_from(Work)
        .where(Work.child_id == body.child_id, Work.lesson_id == body.lesson_id)
    ) or 0

    pages_payload: dict | list = body.pages
    if body.comparison is not None:
        pages_payload = {"pages": body.pages, "comparison": body.comparison}
    work = Work(
        id=str(uuid.uuid4()),
        child_id=body.child_id,
        lesson_id=body.lesson_id,
        title=body.title,
        pages_json=json.dumps(pages_payload, ensure_ascii=False),
        prompt_text=body.prompt_text,
        revision_count=0,
        created_at=datetime.utcnow(),
    )
    db.add(work)

    awarded = 0
    if existing_count == 0:
        progress = _get_or_create_progress(
            db, child_id=body.child_id, lesson_id=body.lesson_id
        )
        progress.points_earned += GENERATE_POINTS
        progress.updated_at = datetime.utcnow()
        awarded = GENERATE_POINTS

    db.commit()
    db.refresh(work)
    return {
        "id": work.id,
        "title": work.title,
        "points_awarded": awarded,
        "revision_count": work.revision_count,
    }


@router.get("/works/{work_id}")
def get_work(work_id: str, db: Session = Depends(get_db)):
    work = db.get(Work, work_id)
    if work is None:
        raise HTTPException(status_code=404, detail="work not found")
    child = db.get(Child, work.child_id)
    try:
        lesson = load_lesson(work.lesson_id)
        knowledge_point = lesson.get("knowledge_point", "")
    except FileNotFoundError:
        knowledge_point = ""
    progress = db.scalars(
        select(LessonProgress).where(
            LessonProgress.child_id == work.child_id,
            LessonProgress.lesson_id == work.lesson_id,
        )
    ).first()
    raw = json.loads(work.pages_json)
    if isinstance(raw, dict) and "pages" in raw:
        pages = raw.get("pages") or []
        comparison = raw.get("comparison")
    else:
        pages = raw
        comparison = None
    return {
        "id": work.id,
        "title": work.title,
        "pages": pages,
        "comparison": comparison,
        "child_display_name": child.display_name if child else "",
        "knowledge_point": knowledge_point,
        "reflection": progress.reflection if progress else "",
        "lesson_id": work.lesson_id,
    }


@router.get("/parent/summary")
def parent_summary(child_id: int = 1, db: Session = Depends(get_db)):
    items = []
    creatures = db.scalars(
        select(Creature)
        .where(Creature.child_id == child_id, Creature.is_seed == 0)
        .order_by(Creature.created_at.desc())
    ).all()
    for creature in creatures:
        try:
            lesson = load_lesson(creature.lesson_id)
            knowledge_point = lesson.get("knowledge_point", "")
        except FileNotFoundError:
            knowledge_point = ""
        progress = db.scalars(
            select(LessonProgress).where(
                LessonProgress.child_id == child_id,
                LessonProgress.lesson_id == creature.lesson_id,
            )
        ).first()
        items.append(
            {
                "built": f"潮汐池生物「{creature.name}」（说清楚分 {creature.clarity_score}）",
                "practiced": f"给 AI 说具体：{knowledge_point}",
                "reflection": progress.reflection if progress else "",
                "work_id": creature.id,
                "lesson_id": creature.lesson_id,
                "kind": "creature",
            }
        )
    if items:
        return items

    # Legacy story works fallback
    works = db.scalars(
        select(Work)
        .where(Work.child_id == child_id)
        .order_by(Work.created_at.desc())
    ).all()
    for work in works:
        try:
            lesson = load_lesson(work.lesson_id)
            knowledge_point = lesson.get("knowledge_point", "")
        except FileNotFoundError:
            knowledge_point = ""
        progress = db.scalars(
            select(LessonProgress).where(
                LessonProgress.child_id == work.child_id,
                LessonProgress.lesson_id == work.lesson_id,
            )
        ).first()
        items.append(
            {
                "built": f"《{work.title}》作品",
                "practiced": f"给 AI 说具体：{knowledge_point}",
                "reflection": progress.reflection if progress else "",
                "work_id": work.id,
                "lesson_id": work.lesson_id,
                "kind": "work",
            }
        )
    return items
