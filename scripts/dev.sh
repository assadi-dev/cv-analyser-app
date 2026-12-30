#!/usr/bin/env bash
# Applies the migrations of both sides, then runs the API and the app together.
# Ctrl+C stops both. The API repository is expected next to this one.
set -euo pipefail

APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
API_DIR="${API_DIR:-$APP_DIR/../cv-analyser-api}"
API_PORT="${API_PORT:-8000}"
APP_PORT="${APP_PORT:-3000}"

fail() { echo "Erreur : $1" >&2; exit 1; }

[ -x "$API_DIR/.venv/bin/uvicorn" ] || fail "API introuvable ou non installée dans $API_DIR (voir son README). Autre dossier : API_DIR=... npm run dev:all"
[ -d "$APP_DIR/node_modules" ] || fail "dépendances de l'app absentes : npm install"
# Next would silently move to another port, and the sign-in addresses would be wrong.
for port in "$API_PORT" "$APP_PORT"; do
  if lsof -nP -iTCP:"$port" -sTCP:LISTEN >/dev/null 2>&1; then
    fail "le port $port est déjà pris. Arrêtez le serveur qui l'utilise."
  fi
done

echo "Migrations de l'API..."
(cd "$API_DIR" && .venv/bin/alembic upgrade head) || fail "les migrations de l'API ont échoué"
echo "Migrations de l'app..."
(cd "$APP_DIR" && npm run db:migrate) || fail "les migrations de l'app ont échoué"

pids=()
cleanup() {
  trap - EXIT INT TERM HUP
  [ ${#pids[@]} -gt 0 ] || return 0
  echo ""
  echo "Arrêt des serveurs..."
  # The whole group of each server: npm and uvicorn --reload start children of their own.
  for pid in "${pids[@]}"; do kill -TERM -- "-$pid" 2>/dev/null || true; done
  wait 2>/dev/null || true
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM HUP

set -m # one process group per server
echo "API sur http://localhost:$API_PORT"
(cd "$API_DIR" && exec .venv/bin/uvicorn app.main:app --reload --port "$API_PORT") </dev/null &
pids+=($!)
echo "App sur http://localhost:$APP_PORT"
(cd "$APP_DIR" && exec npm run dev -- --port "$APP_PORT") </dev/null &
pids+=($!)

# One server without the other is of no use. (macOS bash has no "wait -n".)
while kill -0 "${pids[0]}" 2>/dev/null && kill -0 "${pids[1]}" 2>/dev/null; do sleep 1; done
fail "un des deux serveurs s'est arrêté"
