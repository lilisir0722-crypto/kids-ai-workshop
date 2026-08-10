from pydantic import BaseModel, Field
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import Response

from app.services.rate_limit import limit_tts
from app.services.tts import DEFAULT_VOICE, synthesize_mp3

router = APIRouter(tags=["tts"])


class TtsRequest(BaseModel):
    text: str = Field(min_length=1, max_length=280)
    voice: str | None = None


@router.post("/tts")
async def create_tts(
    body: TtsRequest,
    _rl: None = Depends(limit_tts),
):
    text = body.text.strip()
    if not text:
        raise HTTPException(status_code=400, detail="text required")
    try:
        audio = await synthesize_mp3(text, voice=body.voice)
    except Exception as exc:  # noqa: BLE001 — surface upstream TTS failures
        raise HTTPException(status_code=502, detail=f"tts failed: {exc}") from exc
    if not audio:
        raise HTTPException(status_code=502, detail="empty audio")
    return Response(
        content=audio,
        media_type="audio/mpeg",
        headers={
            "Cache-Control": "public, max-age=86400",
            "X-TTS-Voice": (body.voice or DEFAULT_VOICE),
        },
    )
