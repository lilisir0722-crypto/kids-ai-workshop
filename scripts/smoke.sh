#!/usr/bin/env bash
set -euo pipefail

API_BASE="${API_BASE:-http://localhost:8010}"

echo "==> GET /health"
curl -sf "$API_BASE/health" | grep -q '"ok"[[:space:]]*:[[:space:]]*true'

echo "==> GET /lessons"
curl -sf "$API_BASE/lessons" | grep -q 'lesson_01'

echo "==> POST /generate/story (safe slots)"
GEN_JSON=$(curl -sf -X POST "$API_BASE/generate/story" \
  -H "Content-Type: application/json" \
  -d '{
    "child_id": 1,
    "lesson_id": "lesson_01",
    "who": "小兔子",
    "where": "灵感岛",
    "doing": "找朋友",
    "detail": "戴着红帽子"
  }')

export GEN_JSON
WORK_JSON=$(python3 -c '
import json, os
pages = json.loads(os.environ["GEN_JSON"])["pages"]
print(json.dumps({
    "child_id": 1,
    "lesson_id": "lesson_01",
    "title": "烟雾测试故事",
    "pages": pages,
    "prompt_text": "who=小兔子; where=灵感岛; doing=找朋友; detail=戴着红帽子",
}, ensure_ascii=False))
')

echo "==> POST /works"
WORK_RESP=$(curl -sf -X POST "$API_BASE/works" \
  -H "Content-Type: application/json" \
  -d "$WORK_JSON")
export WORK_RESP
WORK_ID=$(python3 -c 'import json, os; print(json.loads(os.environ["WORK_RESP"])["id"])')

echo "==> GET /works/${WORK_ID}"
curl -sf "$API_BASE/works/$WORK_ID" | grep -q "$WORK_ID"

echo "Smoke OK (work_id=$WORK_ID)"
