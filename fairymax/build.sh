#!/bin/sh
# Rebuilds prebuilt/fairymax.worker.js. Needs Emscripten (emcc, tested with 3.1.6).
# The result is committed so that "npm run build" works without Emscripten.
set -e
cd "$(dirname "$0")"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT

# fairymax.c is compiled unchanged; fmax.ini is built into the program.
emcc -std=gnu89 -O2 -fwrapv -w -DFAIRYDIR='"."' -Dmain=fairymax_main -c fairymax.c -o "$tmp/fairymax.o"
emcc -O2 "$tmp/fairymax.o" wasm_main.c -o "$tmp/engine.js" \
  -sSINGLE_FILE=1 -sMODULARIZE=1 -sEXPORT_NAME=createFairyMax \
  -sENVIRONMENT=worker -sALLOW_MEMORY_GROWTH=1 -sINITIAL_MEMORY=67108864 \
  -sEXPORTED_FUNCTIONS=_run_engine \
  --embed-file fmax.ini@fmax.ini
cat "$tmp/engine.js" worker.js > prebuilt/fairymax.worker.js
