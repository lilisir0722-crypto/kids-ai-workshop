from fastapi import APIRouter, HTTPException

from app.schemas import StoryGenerateRequest
from app.services.safety import check_text
from app.services.story_gen import generate_story_pages

router = APIRouter(prefix="/generate", tags=["generate"])


@router.post("/story")
def generate_story(body: StoryGenerateRequest):
    blocked = check_text(body.who, body.where, body.doing, body.detail)
    if blocked is not None:
        raise HTTPException(status_code=400, detail=f"blocked word: {blocked}")
    pages = generate_story_pages(body.who, body.where, body.doing, body.detail)
    return {"pages": pages}
