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

## MVP status

**Done:** Experience lesson 1 (潮汐池生物 + 对比/改细节/二选一 + 旁白), guest identity, parent proof, lead capture, optional LLM creature mode, Docker soft-launch compose.

**Not yet:** Lessons 2–6, WeChat OAuth, payment, ICP-ready production hardening.

## Soft launch (before paid ads)

1. Copy env templates and fill secrets:
   - `apps/api/.env.example` → server env / compose `.env`
   - `apps/web/.env.example` → set `NEXT_PUBLIC_API_BASE` to your **public API URL**
2. Creature visuals use **LLM by default**. Copy `apps/api/.env.example` → `apps/api/.env` and set:
   ```bash
   CREATURE_GEN_MODE=llm
   LLM_API_BASE=https://api.deepseek.com/v1
   LLM_API_KEY=sk-...
   LLM_MODEL=flash
   # 潮汐生物默认 deepseek-v4-flash；需要时可改 pro / deepseek-v4-pro
   ```
   Without a key, the API falls back to deterministic mock rules.
3. Deploy:
   ```bash
   export NEXT_PUBLIC_API_BASE=https://api.your-domain.com
   export CORS_ORIGINS=https://your-domain.com
   docker compose up -d --build
   ```
4. Phone checklist: open landing → take a name → finish lesson → creature in `/pond` → leave phone/WeChat → parent proof.
5. Only then run tiny Douyin budget tests.

## One-command local start

```bash
./scripts/dev.sh
```

Starts API (`:8010`) and Web (`:3100`), creates venv / `npm install` / `.env.local` if missing. Ctrl+C stops processes this script started. Logs: `.api.dev.log`, `.web.dev.log`.

Optional ports: `API_PORT=8011 WEB_PORT=3101 ./scripts/dev.sh`

## MVP demo path

1. **Start the stack** — preferred: `./scripts/dev.sh`. Alternatives:
   - **Docker:** `docker compose up --build` (API **:8010**, web **:3100**; browser uses `NEXT_PUBLIC_API_BASE=http://localhost:8010`).
   - **Manual:** two terminals (see below).
2. Open [http://localhost:3100](http://localhost:3100) (`/`).
3. Start the free trial lesson **lesson_01** and complete all four stages (teach → practice → generate → reflect).
4. Open the **share link** for the saved work (`/work/[id]`).
5. Open [http://localhost:3100/parent](http://localhost:3100/parent) to see the parent summary (built / practiced / reflection).

**API smoke test** (expects API on port 8010):

```bash
./scripts/smoke.sh
# or: API_BASE=http://127.0.0.1:8010 ./scripts/smoke.sh
```

## Run the API

Requires **Python 3.11+** (on this machine use `python3.12` if `python3` is older).

```bash
cd apps/api
python3.12 -m venv .venv   # or: python3.11 -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -e ".[dev]"
uvicorn app.main:app --reload --port 8010
```

Health check:

```bash
curl http://localhost:8010/health
# {"ok":true}
```

The API allows CORS from `http://localhost:3100` and `http://127.0.0.1:3100` for the web app.

## Run the web app

```bash
cd apps/web
cp .env.example .env.local   # optional; defaults match local API
npm install
npm run dev
```

Open [http://localhost:3100](http://localhost:3100) (`npm run dev -- --port 3100`).
