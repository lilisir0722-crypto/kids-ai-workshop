from fastapi import APIRouter, Depends, HTTPException

from app.schemas import StoryGenerateRequest
from app.services.rate_limit import limit_generate_story
from app.services.safety import check_text
from app.services.story_gen import generate_story_bundle

router = APIRouter(prefix="/generate", tags=["generate"])


@router.post("/story")
def generate_story(
    body: StoryGenerateRequest,
    _rl: None = Depends(limit_generate_story),
):
    blocked = check_text(body.who, body.where, body.doing, body.detail)
    if blocked is not None:
        raise HTTPException(status_code=400, detail=f"blocked word: {blocked}")
    return generate_story_bundle(body.who, body.where, body.doing, body.detail)
