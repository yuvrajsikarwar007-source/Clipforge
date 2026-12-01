#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/frontend"

echo "Starting Shortify Frontend Studio on http://localhost:3000..."
npm run dev
