#!/bin/bash
set -e
cd "$(dirname "$0")"
if ! command -v npm >/dev/null; then echo 'Install Node.js 22 or newer first: https://nodejs.org/'; read -r -p 'Press Enter to exit'; exit 1; fi
if [ ! -d node_modules/three ] || [ ! -d node_modules/vite ]; then npm install; fi
npm run dev
