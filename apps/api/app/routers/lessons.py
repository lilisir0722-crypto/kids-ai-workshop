from fastapi import APIRouter, HTTPException
from app.services.content_loader import list_lessons, load_lesson

router = APIRouter(prefix="/lessons", tags=["lessons"])


@router.get("")
def get_lessons():
    return list_lessons()


@router.get("/{lesson_id}")
def get_lesson(lesson_id: str):
    try:
        return load_lesson(lesson_id)
    except FileNotFoundError:
        raise HTTPException(status_code=404, detail="lesson not found")
