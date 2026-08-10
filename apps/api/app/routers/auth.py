import uuid
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.db import get_db
from app.models import Child, Family, GuestSession
from app.services.rate_limit import limit_guest

router = APIRouter(prefix="/auth", tags=["auth"])


class GuestStartRequest(BaseModel):
    display_name: str = Field(min_length=1, max_length=16)


class GuestStartResponse(BaseModel):
    token: str
    child_id: int
    display_name: str


@router.post("/guest", response_model=GuestStartResponse)
def start_guest(
    body: GuestStartRequest,
    db: Session = Depends(get_db),
    _rl: None = Depends(limit_guest),
):
    name = body.display_name.strip()
    if not name:
        raise HTTPException(status_code=400, detail="display_name required")
    fam = Family(parent_name="体验家长")
    db.add(fam)
    db.flush()
    child = Child(family_id=fam.id, display_name=name)
    db.add(child)
    db.flush()
    token = uuid.uuid4().hex
    db.add(
        GuestSession(token=token, child_id=child.id, created_at=datetime.utcnow())
    )
    db.commit()
    return GuestStartResponse(
        token=token, child_id=child.id, display_name=child.display_name
    )


@router.get("/me")
def auth_me(token: str, db: Session = Depends(get_db)):
    session = db.get(GuestSession, token)
    if session is None:
        raise HTTPException(status_code=401, detail="invalid token")
    child = db.get(Child, session.child_id)
    if child is None:
        raise HTTPException(status_code=401, detail="child missing")
    return {
        "token": token,
        "child_id": child.id,
        "display_name": child.display_name,
    }
