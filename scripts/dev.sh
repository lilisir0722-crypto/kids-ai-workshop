#!/usr/bin/env bash
# One-shot local start: API (:8010) + Web (:3100)
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
API_DIR="$ROOT/apps/api"
WEB_DIR="$ROOT/apps/web"
# Defaults avoid common conflicts (e.g. other apps on 3000/8000).
API_PORT="${API_PORT:-8010}"
WEB_PORT="${WEB_PORT:-3100}"
API_PID=""
WEB_PID=""

log() { printf '%s\n' "$*"; }
die() { printf 'Error: %s\n' "$*" >&2; exit 1; }

cleanup() {
  if [[ -n "$WEB_PID" ]] && kill -0 "$WEB_PID" 2>/dev/null; then
    kill "$WEB_PID" 2>/dev/null || true
  fi
  if [[ -n "$API_PID" ]] && kill -0 "$API_PID" 2>/dev/null; then
    kill "$API_PID" 2>/dev/null || true
  fi
}
trap cleanup EXIT INT TERM

pick_python() {
  for cand in python3.12 python3.11 python3; do
    if command -v "$cand" >/dev/null 2>&1; then
      ver="$("$cand" -c 'import sys; print(f"{sys.version_info.major}.{sys.version_info.minor}")')"
      major="${ver%%.*}"
      minor="${ver#*.}"
      if [[ "$major" -gt 3 ]] || { [[ "$major" -eq 3 ]] && [[ "$minor" -ge 11 ]]; }; then
        echo "$cand"
        return 0
      fi
    fi
  done
  return 1
}

wait_http() {
  local url="$1" name="$2" tries="${3:-90}"
  local i=0
  # Accept any HTTP response (Next may briefly 404 while compiling).
  while (( i < tries )); do
    code="$(curl -s -o /dev/null -w '%{http_code}' --connect-timeout 1 "$url" 2>/dev/null || true)"
    if [[ "$code" =~ ^[1-5][0-9][0-9]$ ]]; then
      return 0
    fi
    sleep 0.5
    i=$((i + 1))
  done
  die "$name did not become ready ($url)"
}

command -v curl >/dev/null 2>&1 || die "curl is required"
command -v npm >/dev/null 2>&1 || die "npm is required"
PY="$(pick_python)" || die "Need Python 3.11+ (tried python3.12 / python3.11 / python3)"

# Avoid Watchpack EMFILE on macOS when many files are open.
ulimit -n 65536 2>/dev/null || ulimit -n 10240 2>/dev/null || true

# --- API ---
cd "$API_DIR"
if [[ ! -f .env && -f .env.example ]]; then
  cp .env.example .env
  log "Created apps/api/.env from .env.example — set LLM_API_KEY to enable real LLM."
fi
if [[ -f .env ]]; then
  set -a
  # shellcheck disable=SC1091
  source .env
  set +a
fi
if [[ ! -d .venv ]]; then
  log "Creating API venv with $PY ..."
  "$PY" -m venv .venv
fi
# shellcheck disable=SC1091
source .venv/bin/activate
if ! python -c 'import fastapi, uvicorn' 2>/dev/null; then
  log "Installing API dependencies ..."
  pip install -e ".[dev]"
fi

if curl -sf "http://127.0.0.1:${API_PORT}/health" >/dev/null 2>&1; then
  log "API already running on :${API_PORT} — reusing it"
else
  log "Starting API on :${API_PORT} ..."
  uvicorn app.main:app --reload --host 127.0.0.1 --port "$API_PORT" \
    >"$ROOT/.api.dev.log" 2>&1 &
  API_PID=$!
  wait_http "http://127.0.0.1:${API_PORT}/health" "API"
fi
if [[ "${CREATURE_GEN_MODE:-llm}" == "llm" ]]; then
  if [[ -n "${LLM_API_KEY:-}" ]]; then
    log "Creature gen: LLM (${LLM_MODEL:-model} @ ${LLM_API_BASE:-api})"
  else
    log "Creature gen: LLM requested but LLM_API_KEY empty → mock fallback. Edit apps/api/.env"
  fi
fi

# --- Web ---
cd "$WEB_DIR"
if [[ ! -f .env.local ]]; then
  if [[ -f .env.example ]]; then
    cp .env.example .env.local
  else
    echo "NEXT_PUBLIC_API_BASE=http://127.0.0.1:${API_PORT}" > .env.local
  fi
  # keep port in sync if API_PORT overridden
  if grep -q 'NEXT_PUBLIC_API_BASE=' .env.local; then
    sed -i.bak "s|^NEXT_PUBLIC_API_BASE=.*|NEXT_PUBLIC_API_BASE=http://127.0.0.1:${API_PORT}|" .env.local
    rm -f .env.local.bak
  fi
fi

if [[ ! -d node_modules ]]; then
  log "Installing web dependencies ..."
  npm install
fi

if curl -sf "http://127.0.0.1:${WEB_PORT}" >/dev/null 2>&1; then
  log "Web already running on :${WEB_PORT} — reusing it"
else
  log "Starting Web on :${WEB_PORT} ..."
  # Drop stale Turbopack/webpack cache that can 404 all routes after EMFILE errors.
  rm -rf "$WEB_DIR/.next"
  npm run dev -- --hostname 127.0.0.1 --port "$WEB_PORT" \
    >"$ROOT/.web.dev.log" 2>&1 &
  WEB_PID=$!
  wait_http "http://127.0.0.1:${WEB_PORT}" "Web"
fi

log ""
log "灵感岛已启动"
log "  落地页 / 上课:  http://127.0.0.1:${WEB_PORT}"
log "  家长证明:      http://127.0.0.1:${WEB_PORT}/parent"
log "  API:           http://127.0.0.1:${API_PORT}/health"
log "  日志:          $ROOT/.api.dev.log  $ROOT/.web.dev.log"
log ""
log "按 Ctrl+C 停止（若本次脚本拉起了进程）"

# Keep script alive while children run; if we only reused existing servers, wait forever until Ctrl+C
if [[ -n "$API_PID" || -n "$WEB_PID" ]]; then
  wait
else
  log "未由本脚本拉起新进程；Ctrl+C 仅退出脚本，不停止已有服务。"
  while true; do sleep 3600; done
fi
