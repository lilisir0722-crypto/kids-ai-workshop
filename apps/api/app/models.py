from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db import Base


class Family(Base):
    __tablename__ = "families"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    parent_name: Mapped[str] = mapped_column(String(64), default="家长")
    children: Mapped[list["Child"]] = relationship(back_populates="family")


class Child(Base):
    __tablename__ = "children"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    family_id: Mapped[int] = mapped_column(ForeignKey("families.id"))
    display_name: Mapped[str] = mapped_column(String(64))
    family: Mapped["Family"] = relationship(back_populates="children")
    progresses: Mapped[list["LessonProgress"]] = relationship(back_populates="child")
    works: Mapped[list["Work"]] = relationship(back_populates="child")


class LessonProgress(Base):
    __tablename__ = "lesson_progress"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    child_id: Mapped[int] = mapped_column(ForeignKey("children.id"))
    lesson_id: Mapped[str] = mapped_column(String(32), index=True)
    stage: Mapped[str] = mapped_column(String(32), default="teach")
    practice_json: Mapped[str] = mapped_column(Text, default="{}")
    reflection: Mapped[str] = mapped_column(Text, default="")
    points_earned: Mapped[int] = mapped_column(Integer, default=0)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    child: Mapped["Child"] = relationship(back_populates="progresses")


class Work(Base):
    __tablename__ = "works"
    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    child_id: Mapped[int] = mapped_column(ForeignKey("children.id"))
    lesson_id: Mapped[str] = mapped_column(String(32))
    title: Mapped[str] = mapped_column(String(128))
    pages_json: Mapped[str] = mapped_column(Text)
    prompt_text: Mapped[str] = mapped_column(Text, default="")
    revision_count: Mapped[int] = mapped_column(Integer, default=0)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    child: Mapped["Child"] = relationship(back_populates="works")
