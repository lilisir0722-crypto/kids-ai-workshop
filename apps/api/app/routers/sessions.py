import json
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db import get_db
from app.models import LessonProgress
from app.schemas import AdvanceSessionRequest
from app.services.progress import STAGE_POINTS, next_stage

router = APIRouter(prefix="/sessions", tags=["sessions"])


def _normalize_legacy_stage(progress: LessonProgress) -> None:
    """Map removed steps onto the current teach → practice → done path."""
    if progress.stage == "generate":
        progress.stage = "practice"
    elif progress.stage == "reflect":
        progress.stage = "done"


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


@router.get("/{lesson_id}")
def get_session(lesson_id: str, child_id: int = 1, db: Session = Depends(get_db)):
    progress = _get_or_create_progress(db, child_id=child_id, lesson_id=lesson_id)
    _normalize_legacy_stage(progress)
    db.commit()
    db.refresh(progress)
    return {
        "stage": progress.stage,
        "points_earned": progress.points_earned,
        "practice_json": progress.practice_json,
        "reflection": progress.reflection,
    }


@router.post("/{lesson_id}/reset")
def reset_session(
    lesson_id: str,
    child_id: int = 1,
    db: Session = Depends(get_db),
):
    """Restart lesson from teach (demo / retry)."""
    progress = _get_or_create_progress(db, child_id=child_id, lesson_id=lesson_id)
    progress.stage = "teach"
    progress.points_earned = 0
    progress.practice_json = "{}"
    progress.reflection = ""
    progress.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(progress)
    return {
        "stage": progress.stage,
        "points_earned": progress.points_earned,
        "practice_json": progress.practice_json,
        "reflection": progress.reflection,
    }


@router.post("/{lesson_id}/advance")
def advance_session(
    lesson_id: str,
    body: AdvanceSessionRequest,
    db: Session = Depends(get_db),
):
    progress = _get_or_create_progress(
        db, child_id=body.child_id, lesson_id=lesson_id
    )
    _normalize_legacy_stage(progress)
    if body.stage != progress.stage:
        raise HTTPException(
            status_code=400,
            detail=f"expected stage {progress.stage}, got {body.stage}",
        )
    if progress.stage == "done":
        raise HTTPException(status_code=400, detail="lesson already completed")

    awarded = STAGE_POINTS.get(body.stage, 0)
    progress.points_earned += awarded
    if body.practice is not None:
        progress.practice_json = json.dumps(body.practice, ensure_ascii=False)
    if body.reflection is not None:
        progress.reflection = body.reflection
    progress.stage = next_stage(progress.stage)
    progress.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(progress)
    return {
        "stage": progress.stage,
        "points_earned": progress.points_earned,
        "practice_json": progress.practice_json,
        "reflection": progress.reflection,
    }
