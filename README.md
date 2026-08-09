# Kids AI Workshop

Monorepo for a **小学 AI 主题创作课** MVP: a ReadingABC-style learning product where kids complete four-stage lessons (teach → practice → generate → reflect) and share structured story works with parents.

## Documentation

- **Product design:** [docs/superpowers/specs/2026-08-09-kids-ai-workshop-design.md](docs/superpowers/specs/2026-08-09-kids-ai-workshop-design.md)
- **MVP implementation plan:** [docs/superpowers/plans/2026-08-09-kids-ai-workshop-mvp-plan.md](docs/superpowers/plans/2026-08-09-kids-ai-workshop-mvp-plan.md)

## Repository layout

| Path | Role |
|------|------|
| `apps/api` | FastAPI backend — lessons, progress, generation, works |
| `apps/web` | Next.js frontend — landing, lesson flow, share & parent pages |

## MVP demo path

1. **Start the stack** — either Docker or local processes:
   - **Docker:** from repo root, `docker compose up --build`. API is published on **http://localhost:8000**; web on **http://localhost:3000**. The web image is built with `NEXT_PUBLIC_API_BASE=http://localhost:8000` so the browser calls the host-mapped API port (not `http://api:8000`).
   - **Local:** run API and web in two terminals (see below).
2. Open [http://localhost:3000](http://localhost:3000) (`/`).
3. Start the free trial lesson **lesson_01** and complete all four stages (teach → practice → generate → reflect).
4. Open the **share link** for the saved work (`/work/[id]`).
5. Open [http://localhost:3000/parent](http://localhost:3000/parent) to see the parent summary (built / practiced / reflection).

**API smoke test** (expects API on port 8000):

```bash
./scripts/smoke.sh
# or: API_BASE=http://127.0.0.1:8000 ./scripts/smoke.sh
```

## Run the API

Requires **Python 3.11+** (on this machine use `python3.12` if `python3` is older).

```bash
cd apps/api
python3.12 -m venv .venv   # or: python3.11 -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -e ".[dev]"
uvicorn app.main:app --reload --port 8000
```

Health check:

```bash
curl http://localhost:8000/health
# {"ok":true}
```

The API allows CORS from `http://localhost:3000` and `http://127.0.0.1:3000` for the web app.

## Run the web app

```bash
cd apps/web
cp .env.example .env.local   # optional; defaults match local API
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).
