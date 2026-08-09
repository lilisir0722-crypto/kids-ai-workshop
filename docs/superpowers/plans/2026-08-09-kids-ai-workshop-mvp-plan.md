# Kids AI Workshop MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 上线可演示的「灵感岛」体验课 1：家长落地页 → 孩子完成四段课（知识点→跟做→生成故事页→反思）→ 作品分享页 + 家长三字段证明。

**Architecture:** Monorepo：`apps/web`（Next.js + TypeScript）负责落地页/上课/分享/家长页；`apps/api`（FastAPI + Python）负责课程数据、进度、故事生成（LLM 可 mock）、作品存储。第一版用 SQLite + 本地 JSON 课程内容，便于单人跑通；生成结果为结构化故事页 JSON，前端渲染，不跳外部工具。

**Tech Stack:** Next.js 15 (App Router)、TypeScript、Tailwind CSS、FastAPI、Pydantic v2、SQLite (SQLAlchemy)、httpx、pytest、Docker Compose。

**Spec:** `docs/superpowers/specs/2026-08-09-kids-ai-workshop-design.md`

**Out of this plan（下一份计划再做）：** 课 2–6 完整内容、本周创作展评、真实支付、微信登录、对象存储上云。

---

## File structure (lock-in)

```
kids-ai-workshop/
├── apps/
│   ├── api/
│   │   ├── pyproject.toml
│   │   ├── app/
│   │   │   ├── main.py                 # FastAPI entry
│   │   │   ├── db.py                   # engine + session
│   │   │   ├── models.py               # Family, Child, Progress, Work
│   │   │   ├── schemas.py              # Pydantic IO
│   │   │   ├── content/
│   │   │   │   └── lesson_01.json      # 体验课内容
│   │   │   ├── routers/
│   │   │   │   ├── lessons.py
│   │   │   │   ├── sessions.py
│   │   │   │   ├── generate.py
│   │   │   │   └── works.py
│   │   │   └── services/
│   │   │       ├── content_loader.py
│   │   │       ├── progress.py
│   │   │       ├── safety.py
│   │   │       └── story_gen.py        # LLM or deterministic mock
│   │   └── tests/
│   │       ├── test_lessons.py
│   │       ├── test_generate.py
│   │       └── test_works.py
│   └── web/
│       ├── package.json
│       ├── next.config.ts
│       ├── src/
│       │   ├── app/
│       │   │   ├── page.tsx              # 落地页
│       │   │   ├── layout.tsx
│       │   │   ├── globals.css
│       │   │   ├── lesson/[id]/page.tsx  # 上课四段
│       │   │   ├── work/[id]/page.tsx    # 分享页
│       │   │   └── parent/page.tsx       # 家长证明
│       │   ├── components/
│       │   │   ├── LessonTeach.tsx
│       │   │   ├── LessonPractice.tsx
│       │   │   ├── LessonGenerate.tsx
│       │   │   ├── LessonReflect.tsx
│       │   │   └── StoryBook.tsx
│       │   └── lib/
│       │       └── api.ts
│       └── ...
├── docker-compose.yml
└── README.md
```

---

### Task 1: Monorepo + API skeleton

**Files:**
- Create: `apps/api/pyproject.toml`
- Create: `apps/api/app/main.py`
- Create: `apps/api/app/__init__.py`
- Create: `README.md`

- [ ] **Step 1: Create API project metadata**

```toml
# apps/api/pyproject.toml
[project]
name = "kids-ai-api"
version = "0.1.0"
requires-python = ">=3.11"
dependencies = [
  "fastapi>=0.115.0",
  "uvicorn[standard]>=0.32.0",
  "sqlalchemy>=2.0.36",
  "pydantic>=2.9.0",
  "httpx>=0.27.0",
]

[project.optional-dependencies]
dev = ["pytest>=8.3.0", "pytest-asyncio>=0.24.0"]

[tool.pytest.ini_options]
asyncio_mode = "auto"
testpaths = ["tests"]
```

- [ ] **Step 2: Minimal FastAPI app**

```python
# apps/api/app/main.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="Kids AI Workshop API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
def health():
    return {"ok": True}
```

- [ ] **Step 3: Install and verify health**

```bash
cd apps/api && python -m venv .venv && source .venv/bin/activate
pip install -e ".[dev]"
uvicorn app.main:app --reload --port 8000
```

另开终端：

```bash
curl -s http://127.0.0.1:8000/health
```

Expected: `{"ok":true}`

- [ ] **Step 4: Root README**

```markdown
# kids-ai-workshop

小学 AI 主题创作课（灵感岛）。设计见 `docs/superpowers/specs/`，计划见 `docs/superpowers/plans/`。

## Dev

```bash
# API
cd apps/api && source .venv/bin/activate && uvicorn app.main:app --reload --port 8000

# Web (after Task 6)
cd apps/web && npm run dev
```
```

- [ ] **Step 5: Commit**

```bash
git add apps/api README.md
git commit -m "chore: scaffold FastAPI app skeleton"
```

---

### Task 2: Lesson 1 content as data

**Files:**
- Create: `apps/api/app/content/lesson_01.json`
- Create: `apps/api/app/services/content_loader.py`
- Create: `apps/api/tests/test_lessons.py`
- Create: `apps/api/app/routers/lessons.py`
- Modify: `apps/api/app/main.py`

- [ ] **Step 1: Write failing test for lesson load**

```python
# apps/api/tests/test_lessons.py
from app.services.content_loader import load_lesson

def test_lesson_01_has_four_stages():
    lesson = load_lesson("lesson_01")
    assert lesson["id"] == "lesson_01"
    assert lesson["title"]
    assert "teach" in lesson["stages"]
    assert "practice" in lesson["stages"]
    assert "generate" in lesson["stages"]
    assert "reflect" in lesson["stages"]
    assert lesson["knowledge_point"]
```

- [ ] **Step 2: Run test — expect fail**

```bash
cd apps/api && source .venv/bin/activate && pytest tests/test_lessons.py::test_lesson_01_has_four_stages -v
```

Expected: FAIL (module/file missing)

- [ ] **Step 3: Add lesson JSON + loader**

```json
{
  "id": "lesson_01",
  "order": 1,
  "free": true,
  "title": "说具体，AI 才懂你",
  "knowledge_point": "线索越清楚，结果越稳",
  "ip": "灵感岛",
  "stages": {
    "teach": {
      "minutes": 4,
      "headline": "AI 不是猜心术",
      "bullets": [
        "你说得越具体，AI 越容易做出你想要的作品",
        "至少说清：谁、在哪里、在做什么",
        "加一个特别细节，作品会更像你的"
      ],
      "example_bad": "做个故事",
      "example_good": "一只戴黄帽子的小狐，在灵感岛沙滩上捡发光贝壳"
    },
    "practice": {
      "prompt_hint": "试着把「谁 + 哪里 + 做什么 + 一个细节」写进一句话",
      "slots": ["who", "where", "doing", "detail"],
      "slot_labels": {
        "who": "谁（角色）",
        "where": "在哪里",
        "doing": "在做什么",
        "detail": "一个特别细节"
      },
      "starter": {
        "who": "小狐阿亮",
        "where": "灵感岛灯塔边",
        "doing": "给朋友送星光卡片",
        "detail": "卡片会轻轻发光"
      }
    },
    "generate": {
      "artifact": "story_pages",
      "page_count": 3,
      "max_revisions": 3,
      "system_style": "温馨、适龄 8-10 岁、无暴力恐怖、短句"
    },
    "reflect": {
      "prompt": "用一句话告诉家长：这节课你学到了什么？",
      "placeholder": "例如：要把谁、在哪里、做什么说清楚"
    }
  }
}
```

```python
# apps/api/app/services/content_loader.py
from __future__ import annotations
import json
from pathlib import Path

CONTENT_DIR = Path(__file__).resolve().parent.parent / "content"

def load_lesson(lesson_id: str) -> dict:
    path = CONTENT_DIR / f"{lesson_id}.json"
    if not path.exists():
        raise FileNotFoundError(lesson_id)
    return json.loads(path.read_text(encoding="utf-8"))

def list_lessons() -> list[dict]:
    lessons = []
    for path in sorted(CONTENT_DIR.glob("lesson_*.json")):
        data = json.loads(path.read_text(encoding="utf-8"))
        lessons.append({
            "id": data["id"],
            "order": data["order"],
            "title": data["title"],
            "free": data.get("free", False),
            "knowledge_point": data["knowledge_point"],
        })
    return sorted(lessons, key=lambda x: x["order"])
```

- [ ] **Step 4: Expose GET /lessons and GET /lessons/{id}**

```python
# apps/api/app/routers/lessons.py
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
```

在 `main.py` 中：`app.include_router(router)`（从 `app.routers.lessons` 导入）。

- [ ] **Step 5: Run test — expect pass**

```bash
pytest tests/test_lessons.py -v
```

Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add apps/api/app/content apps/api/app/services apps/api/app/routers apps/api/tests apps/api/app/main.py
git commit -m "feat: add lesson_01 content and lessons API"
```

---

### Task 3: DB models + demo family bootstrap

**Files:**
- Create: `apps/api/app/db.py`
- Create: `apps/api/app/models.py`
- Create: `apps/api/app/schemas.py`
- Modify: `apps/api/app/main.py` (startup create tables + seed)

- [ ] **Step 1: Define models**

```python
# apps/api/app/db.py
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, DeclarativeBase

SQLALCHEMY_DATABASE_URL = "sqlite:///./kids_ai.db"
engine = create_engine(
    SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

class Base(DeclarativeBase):
    pass

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
```

```python
# apps/api/app/models.py
from datetime import datetime
from sqlalchemy import String, Integer, DateTime, ForeignKey, Text, Boolean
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
    stage: Mapped[str] = mapped_column(String(32), default="teach")  # teach|practice|generate|reflect|done
    practice_json: Mapped[str] = mapped_column(Text, default="{}")
    reflection: Mapped[str] = mapped_column(Text, default="")
    points_earned: Mapped[int] = mapped_column(Integer, default=0)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    child: Mapped["Child"] = relationship(back_populates="progresses")

class Work(Base):
    __tablename__ = "works"
    id: Mapped[str] = mapped_column(String(36), primary_key=True)  # uuid
    child_id: Mapped[int] = mapped_column(ForeignKey("children.id"))
    lesson_id: Mapped[str] = mapped_column(String(32))
    title: Mapped[str] = mapped_column(String(128))
    pages_json: Mapped[str] = mapped_column(Text)  # list[{title,body}]
    prompt_text: Mapped[str] = mapped_column(Text, default="")
    revision_count: Mapped[int] = mapped_column(Integer, default=0)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    child: Mapped["Child"] = relationship(back_populates="works")
```

- [ ] **Step 2: On startup, create tables and seed demo child id=1**

```python
# in main.py lifespan or @app.on_event("startup")
from app.db import Base, engine, SessionLocal
from app.models import Family, Child

def seed():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    if not db.query(Child).first():
        fam = Family(parent_name="体验家长")
        db.add(fam)
        db.flush()
        db.add(Child(family_id=fam.id, display_name="乐乐"))
        db.commit()
    db.close()
```

MVP 约定：未接登录前，所有请求默认 `child_id=1`。

- [ ] **Step 3: Commit**

```bash
git add apps/api/app/db.py apps/api/app/models.py apps/api/app/main.py
git commit -m "feat: add sqlite models and demo family seed"
```

---

### Task 4: Progress API (four stages)

**Files:**
- Create: `apps/api/app/routers/sessions.py`
- Create: `apps/api/app/services/progress.py`
- Create: `apps/api/tests/test_progress.py`
- Modify: `apps/api/app/main.py`

- [ ] **Step 1: Failing test — advance stage awards points once**

```python
# apps/api/tests/test_progress.py
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_complete_teach_awards_points():
    r = client.post("/sessions/lesson_01/advance", json={"stage": "teach", "child_id": 1})
    assert r.status_code == 200
    body = r.json()
    assert body["stage"] == "practice"
    assert body["points_earned"] >= 1
```

- [ ] **Step 2: Implement advance logic**

Stage order: `teach → practice → generate → reflect → done`  
Points (MVP): teach+1, practice+1, generate+2 (on first work save — next task), reflect+1.

```python
# apps/api/app/services/progress.py
STAGE_ORDER = ["teach", "practice", "generate", "reflect", "done"]
STAGE_POINTS = {"teach": 1, "practice": 1, "reflect": 1}

def next_stage(current: str) -> str:
    i = STAGE_ORDER.index(current)
    return STAGE_ORDER[min(i + 1, len(STAGE_ORDER) - 1)]
```

`POST /sessions/{lesson_id}/advance` body: `{ "stage": "teach", "child_id": 1, "practice": {...}?, "reflection": "?" }`  
校验客户端声明完成的 stage 必须等于当前 progress.stage，然后前进并累加积分。

- [ ] **Step 3: pytest pass + commit**

```bash
pytest tests/test_progress.py -v
git add apps/api && git commit -m "feat: lesson stage progress and learning points"
```

---

### Task 5: Story generation (mock-first) + safety filter

**Files:**
- Create: `apps/api/app/services/safety.py`
- Create: `apps/api/app/services/story_gen.py`
- Create: `apps/api/app/routers/generate.py`
- Create: `apps/api/tests/test_generate.py`

- [ ] **Step 1: Failing test**

```python
def test_generate_story_three_pages():
    r = client.post("/generate/story", json={
        "child_id": 1,
        "lesson_id": "lesson_01",
        "who": "小狐阿亮",
        "where": "灵感岛沙滩",
        "doing": "捡发光贝壳",
        "detail": "贝壳会唱歌"
    })
    assert r.status_code == 200
    pages = r.json()["pages"]
    assert len(pages) == 3
    assert all("body" in p for p in pages)

def test_blocked_words_rejected():
    r = client.post("/generate/story", json={
        "child_id": 1,
        "lesson_id": "lesson_01",
        "who": "坏人",
        "where": "战场",
        "doing": "打架",
        "detail": "流血"
    })
    assert r.status_code == 400
```

- [ ] **Step 2: Safety denylist (MVP)**

```python
# apps/api/app/services/safety.py
BLOCKLIST = ["打仗", "流血", "杀死", "色情", "自杀", "毒品"]

def check_text(*parts: str) -> str | None:
    text = " ".join(parts)
    for w in BLOCKLIST:
        if w in text:
            return w
    return None
```

- [ ] **Step 3: Deterministic mock generator (no API key required)**

```python
# apps/api/app/services/story_gen.py
def generate_story_pages(who: str, where: str, doing: str, detail: str) -> list[dict]:
    return [
        {"title": "开始", "body": f"{who}来到{where}，准备{doing}。"},
        {"title": "发现", "body": f"忽然注意到：{detail}。大家都很惊喜。"},
        {"title": "结尾", "body": f"{who}把这件事记在心里，灵感岛又多了一个小故事。"},
    ]
```

环境变量 `STORY_GEN_MODE=mock|openai`；MVP 默认 `mock`。真实 LLM 适配器可后加，接口保持不变：输入四槽位，输出 `pages[]`。

- [ ] **Step 4: Router + tests pass + commit**

```bash
pytest tests/test_generate.py -v
git commit -m "feat: story generation with safety filter and mock provider"
```

---

### Task 6: Save work + public share payload

**Files:**
- Create: `apps/api/app/routers/works.py`
- Create: `apps/api/tests/test_works.py`
- Modify: progress points on first save

- [ ] **Step 1: API**

- `POST /works` → create uuid work, save pages_json, bump revision_count, award generate points once  
- `GET /works/{id}` → public share payload: `{ title, pages, child_display_name, knowledge_point, reflection? }`  
- `GET /parent/summary?child_id=1` → list recent works with **built / practiced / reflection**

```python
# parent summary item shape
{
  "built": "《小狐阿亮的星光卡片》故事页",
  "practiced": "说具体：线索越清楚，结果越稳",
  "reflection": "要把谁、在哪里、做什么说清楚",
  "work_id": "...",
  "lesson_id": "lesson_01"
}
```

- [ ] **Step 2: Tests for create + get + parent summary**
- [ ] **Step 3: Commit**

```bash
git commit -m "feat: save works and parent proof summary API"
```

---

### Task 7: Next.js web app skeleton + API client

**Files:**
- Create: `apps/web/*` (create-next-app)
- Create: `apps/web/src/lib/api.ts`

- [ ] **Step 1: Scaffold**

```bash
cd apps && npx create-next-app@15 web --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm
```

- [ ] **Step 2: API helper**

```typescript
// apps/web/src/lib/api.ts
const BASE = process.env.NEXT_PUBLIC_API_BASE ?? "http://127.0.0.1:8000";

export async function apiGet<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`, { cache: "no-store" });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function apiPost<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}
```

`.env.local`:

```
NEXT_PUBLIC_API_BASE=http://127.0.0.1:8000
```

- [ ] **Step 3: Commit**

```bash
git add apps/web && git commit -m "chore: scaffold Next.js web app"
```

---

### Task 8: Landing page (not a game lobby)

**Files:**
- Modify: `apps/web/src/app/page.tsx`
- Modify: `apps/web/src/app/globals.css`
- Modify: `apps/web/src/app/layout.tsx`

- [ ] **Step 1: Implement landing**

必须包含：
- 品牌名「灵感岛」（可副标题：小学 AI 创作课）
- 一句定位：学会一个 AI 小技能，留下能分享的作品
- 主 CTA：免费体验第 1 课 → `/lesson/lesson_01`
- 次 CTA：家长看学习证明 → `/parent`
- **不要**工坊宫格、宠物、排行榜

视觉：非默认紫蓝渐变；用温暖岛风（沙色/海浪蓝/草木绿 CSS 变量），品牌字要大。

- [ ] **Step 2: Manual check at localhost:3000**
- [ ] **Step 3: Commit**

```bash
git commit -m "feat: marketing landing for lesson-1 acquisition"
```

---

### Task 9: Lesson page — four stages UI

**Files:**
- Create: `apps/web/src/app/lesson/[id]/page.tsx`
- Create: `apps/web/src/components/LessonTeach.tsx`
- Create: `apps/web/src/components/LessonPractice.tsx`
- Create: `apps/web/src/components/LessonGenerate.tsx`
- Create: `apps/web/src/components/LessonReflect.tsx`
- Create: `apps/web/src/components/StoryBook.tsx`

- [ ] **Step 1: Client page loads lesson JSON, keeps local stage state synced with `/sessions/.../advance`**

Flow:
1. `LessonTeach` 展示知识点 + 差/好例子 → 「学会了」→ advance teach  
2. `LessonPractice` 四个槽位表单 → 「去生成」→ advance practice（提交 practice_json）  
3. `LessonGenerate` 调 `/generate/story`，`StoryBook` 翻页预览；可「改一改」最多 3 次（改槽位或追加一句修改说明，MVP 仅允许改槽位重生成）→ `POST /works`  
4. `LessonReflect` 一句话 → advance reflect → 跳转 `/work/{id}` 并提示家长去 `/parent`

文案禁用：闯关、金币、宝石、打怪。

- [ ] **Step 2: Manual E2E on lesson_01 with mock generator**
- [ ] **Step 3: Commit**

```bash
git commit -m "feat: four-stage lesson UI for experience lesson"
```

---

### Task 10: Share page + parent proof page

**Files:**
- Create: `apps/web/src/app/work/[id]/page.tsx`
- Create: `apps/web/src/app/parent/page.tsx`

- [ ] **Step 1: Share page**

- 展示故事翻页  
- 显示知识点字幕（小字）：「本课练习：…」  
- 分享按钮：`navigator.clipboard.writeText(location.href)`  
- 无登录墙（公开读）

- [ ] **Step 2: Parent page**

标题「学习证明」，列表每条：
- 做了什么  
- 练了什么  
- 孩子怎么说  
- 链接到作品  

首页感：学习报告，不是游戏战绩。

- [ ] **Step 3: Commit**

```bash
git commit -m "feat: public work share and parent proof pages"
```

---

### Task 11: Docker Compose + smoke script

**Files:**
- Create: `docker-compose.yml`
- Create: `apps/api/Dockerfile`
- Create: `apps/web/Dockerfile`
- Create: `scripts/smoke.sh`

- [ ] **Step 1: Compose runs api:8000 and web:3000**
- [ ] **Step 2: smoke.sh** curls health, lessons, generate, creates work
- [ ] **Step 3: Commit**

```bash
git commit -m "chore: docker compose and smoke script for MVP"
```

---

### Task 12: Spec status + handoff note

**Files:**
- Modify: `docs/superpowers/specs/2026-08-09-kids-ai-workshop-design.md` status line
- Modify: `README.md` with MVP demo path

- [ ] **Step 1: Document demo path**

1. `docker compose up --build` 或本地双进程  
2. 打开 `/` → 开始体验课  
3. 走完四段 → 打开分享链接 → 打开 `/parent` 看三字段  

- [ ] **Step 2: Commit**

```bash
git commit -m "docs: mark MVP plan ready and demo path"
```

---

## Plan follow-ups (not in this plan)

1. **Plan B — 课 2–6 内容包**：按 §2.6 课序补 JSON + 少量 UI 分支（检查清单、多页导演）  
2. **Plan C — 展评与账号**：创作展评、家长同意门闸、手机号登录、支付  
3. **Plan D — 真实 LLM**：`STORY_GEN_MODE=openai`、成本限额、更强安全审核  

---

## Execution handoff

Plan complete and saved to `docs/superpowers/plans/2026-08-09-kids-ai-workshop-mvp-plan.md`.

**两种执行方式：**

1. **Subagent-driven（推荐）** — 按任务派生子代理，逐任务验收  
2. **Inline** — 在本会话用 executing-plans 按任务推进  

回复选 **1** 或 **2** 后开始写代码；若要改计划范围（例如先不做 Docker）直接说。
