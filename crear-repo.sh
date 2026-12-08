#!/usr/bin/env bash
# Crea el repositorio en GitHub, hace el primer commit y lo sube.
#
# Uso:
#   ./scripts/crear-repo.sh [nombre-del-repo]
#
# Requiere GitHub CLI autenticado (gh auth status) o la variable GH_TOKEN.

set -euo pipefail

REPO_NAME="${1:-japh-eth-portales}"
DESCRIPTION="Prototipo jugable de plataformas 2D inspirado en el cómic Japh & Eth"
VISIBILITY="${VISIBILITY:-private}"

if ! command -v gh >/dev/null 2>&1; then
  echo "Falta GitHub CLI. Instálalo desde https://cli.github.com" >&2
  exit 1
fi

if ! gh auth status >/dev/null 2>&1; then
  echo "GitHub CLI sin sesión. Ejecuta 'gh auth login' o exporta GH_TOKEN." >&2
  exit 1
fi

cd "$(dirname "$0")/.."

if [ ! -d .git ]; then
  git init -b main >/dev/null
fi

git add .
if git diff --cached --quiet; then
  echo "No hay cambios nuevos que commitear."
else
  git commit -m "Prototipo jugable de JAPH & ETH: dos niveles, portales y rescates" >/dev/null
fi

if gh repo view "$REPO_NAME" >/dev/null 2>&1; then
  echo "El repositorio $REPO_NAME ya existe; se añade como remoto."
  git remote get-url origin >/dev/null 2>&1 || git remote add origin "$(gh repo view "$REPO_NAME" --json sshUrl -q .sshUrl)"
else
  gh repo create "$REPO_NAME" --"$VISIBILITY" --description "$DESCRIPTION" --source . --remote origin
fi

git push -u origin main

echo
echo "Listo: $(gh repo view "$REPO_NAME" --json url -q .url)"
echo "Para publicar el juego: Settings → Pages → Source: GitHub Actions."
