#!/usr/bin/env bash
# 用法: tests/go.sh tests/shots/j9.json "k1 k2 k3 k4" [宽] [高] [画质0-3]   （另开终端先运行 npm run preview）
set -e; cd "$(dirname "$0")/.."; npx vite build | grep -iE "error|built"; node tests/shot.mjs "${3:-960}" "${4:-540}" "${5:-1}" "$1" | grep -v ReadPix; cd "${RIFT_OUT:-tests/out}"; python3 "$OLDPWD/tests/sheet.py" sheet.jpg 2 900 $2
