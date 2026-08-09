# Kids AI Workshop

Monorepo for a **小学 AI 主题创作课** MVP: a ReadingABC-style learning product where kids complete four-stage lessons (teach → practice → generate → reflect) and share structured story works with parents.

## Documentation

- **Product design:** [docs/superpowers/specs/2026-08-09-kids-ai-workshop-design.md](docs/superpowers/specs/2026-08-09-kids-ai-workshop-design.md)
- **MVP implementation plan:** [docs/superpowers/plans/2026-08-09-kids-ai-workshop-mvp-plan.md](docs/superpowers/plans/2026-08-09-kids-ai-workshop-mvp-plan.md)

## Repository layout

| Path | Role |
|------|------|
| `apps/api` | FastAPI backend — lessons, progress, generation, works |
| `apps/web` | Next.js frontend — landing, lesson flow, share & parent pages (added in later tasks) |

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

The API allows CORS from `http://localhost:3000` for the web app.

## Run the web app

The Next.js app lives under `apps/web` (scaffolded in a later plan task). Once present:

```bash
cd apps/web
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).
