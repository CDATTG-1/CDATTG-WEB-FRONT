#!/usr/bin/env bash
# Qué es: rebuild de la interfaz en el VPS.
# Por qué: el front se publica solo, pero sigue necesitando la red del backend.
# Lo llama el workflow de GitHub Actions. No toca .env.
# @author Cristian Deysdayr Jiménez

set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

if [[ ! -f .env ]]; then
  echo "error: falta .env en $ROOT (no se crea ni se sobrescribe desde CI)" >&2
  exit 1
fi

if [[ "${DEPLOY_DO_PULL:-0}" == "1" ]]; then
  if [[ -n "$(git status --porcelain)" ]]; then
    echo "error: working tree sucio; resuelva cambios locales antes del pull" >&2
    exit 1
  fi
  git fetch origin main
  git pull --ff-only origin main
fi

if ! docker network inspect cdattg_net >/dev/null 2>&1; then
  echo "error: falta la red cdattg_net. Primero levanta CDATTG-WEB-BACK." >&2
  exit 1
fi

docker compose up -d --build frontend

echo "smoke: GET http://127.0.0.1:9080/"
ok=0
for i in $(seq 1 30); do
  if curl -fsS --max-time 5 "http://127.0.0.1:9080/" >/dev/null; then
    ok=1
    break
  fi
  sleep 2
done
if [[ "$ok" -ne 1 ]]; then
  echo "error: la interfaz no respondio a tiempo" >&2
  docker compose ps >&2 || true
  docker compose logs --tail=80 frontend >&2 || true
  exit 1
fi
echo "deploy ok"
