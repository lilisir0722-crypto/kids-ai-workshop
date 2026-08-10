from typing import Any

from pydantic import BaseModel, Field


class AdvanceSessionRequest(BaseModel):
    stage: str
    child_id: int = 1
    practice: dict[str, Any] | None = None
    reflection: str | None = None


class AdvanceSessionResponse(BaseModel):
    stage: str
    points_earned: int
    practice_json: str
    reflection: str


class StoryGenerateRequest(BaseModel):
    child_id: int = 1
    lesson_id: str
    who: str
    where: str
    doing: str
    detail: str


class StoryPage(BaseModel):
    title: str
    body: str


class StoryGenerateResponse(BaseModel):
    pages: list[StoryPage]


class WorkCreateRequest(BaseModel):
    child_id: int = 1
    lesson_id: str
    title: str
    pages: list[dict[str, Any]] = Field(default_factory=list)
    prompt_text: str = ""
    comparison: dict[str, Any] | None = None


class WorkPublicResponse(BaseModel):
    id: str
    title: str
    pages: list[dict[str, Any]]
    child_display_name: str
    knowledge_point: str
    reflection: str
    lesson_id: str


class ParentSummaryItem(BaseModel):
    built: str
    practiced: str
    reflection: str
    work_id: str
    lesson_id: str
