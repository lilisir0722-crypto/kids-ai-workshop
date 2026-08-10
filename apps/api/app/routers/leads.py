from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.db import get_db
from app.models import Child, Lead
from app.services.rate_limit import limit_leads

router = APIRouter(prefix="/leads", tags=["leads"])


class LeadCreateRequest(BaseModel):
    child_id: int | None = None
    display_name: str = ""
    phone: str = ""
    wechat: str = ""
    source: str = Field(default="lesson_01", max_length=64)


@router.post("")
def create_lead(
    body: LeadCreateRequest,
    db: Session = Depends(get_db),
    _rl: None = Depends(limit_leads),
):
    phone = body.phone.strip()
    wechat = body.wechat.strip()
    if not phone and not wechat:
        raise HTTPException(status_code=400, detail="phone or wechat required")
    if phone and not (
        phone.isdigit() and 8 <= len(phone) <= 15 or phone.startswith("+")
    ):
        # allow simple CN mobile or intl-ish
        digits = "".join(ch for ch in phone if ch.isdigit())
        if len(digits) < 8:
            raise HTTPException(status_code=400, detail="invalid phone")
        phone = digits

    display = body.display_name.strip()
    if body.child_id is not None:
        child = db.get(Child, body.child_id)
        if child:
            display = display or child.display_name

    lead = Lead(
        child_id=body.child_id,
        display_name=display,
        phone=phone,
        wechat=wechat,
        source=body.source.strip() or "lesson_01",
        created_at=datetime.utcnow(),
    )
    db.add(lead)
    db.commit()
    db.refresh(lead)
    return {"id": lead.id, "ok": True}
