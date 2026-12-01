#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"

echo "Starting Shortify Backend API Server on http://localhost:8000..."
./backend/.venv/bin/uvicorn backend.app.main:app --host 0.0.0.0 --port 8000 --reload
