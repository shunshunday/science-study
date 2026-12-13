#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"

: "${EMSDK:?Emscripten SDK is not installed}"

DEPS="${RUNNER_TEMP:-/tmp}/perihelion-web-deps"
mkdir -p "$DEPS"

fetch_verified() {
  local url="$1"
  local destination="$2"
  local expected="$3"

  if [[ -f "$destination" ]] &&
     printf '%s  %s\n' "$expected" "$destination" | sha256sum --check --status; then
    return
  fi

  rm -f "$destination" "$destination.part"
  curl --fail --location --silent --show-error --retry 3 \
    "$url" --output "$destination.part"
  printf '%s  %s\n' "$expected" "$destination.part" | sha256sum --check
  mv "$destination.part" "$destination"
}

# Keep the exact dependency versions and hashes used by the original Windows build.
fetch_verified \
  "https://github.com/g-truc/glm/releases/download/1.0.1/glm-1.0.1-light.zip" \
  "$DEPS/glm-1.0.1-light.zip" \
  "9a995de4da09723bd33ef194e6b79818950e5a8f2e154792f02e4615277cfb8d"

fetch_verified \
  "https://raw.githubusercontent.com/mackron/miniaudio/0.11.22/miniaudio.h" \
  "$DEPS/miniaudio.h" \
  "9019743287e443c55e5737a7297f38e5e358561701d6db2d905afb114390c410"

if [[ ! -f "$DEPS/glm/glm.hpp" ]]; then
  mkdir -p "$DEPS/glm-extract"
  unzip -oq "$DEPS/glm-1.0.1-light.zip" -d "$DEPS/glm-extract"
  if [[ -f "$DEPS/glm-extract/glm/glm.hpp" ]]; then
    cp -a "$DEPS/glm-extract/glm" "$DEPS/glm"
  elif [[ -f "$DEPS/glm-extract/glm/glm/glm.hpp" ]]; then
    cp -a "$DEPS/glm-extract/glm/glm" "$DEPS/glm"
  else
    echo "Could not find glm/glm.hpp in the pinned GLM archive." >&2
    find "$DEPS/glm-extract" -maxdepth 4 -type f -name glm.hpp -print >&2
    exit 1
  fi
fi

echo "Building the original PERIHELION C++ game for WebAssembly..."
em++ \
  -std=c++20 -O2 -DNDEBUG -fexceptions \
  -Ivendor -I"$DEPS" \
  src/web_main.cpp src/media.cpp \
  -o perihelion.js \
  -sUSE_GLFW=3 \
  -sMIN_WEBGL_VERSION=2 -sMAX_WEBGL_VERSION=2 -sFULL_ES3=1 \
  -sALLOW_MEMORY_GROWTH=1 \
  -sINITIAL_MEMORY=536870912 \
  -sMAXIMUM_MEMORY=2147483648 \
  -sSTACK_SIZE=8388608 \
  -sFORCE_FILESYSTEM=1 \
  -sEXIT_RUNTIME=0 \
  -sDISABLE_EXCEPTION_CATCHING=0 \
  -sEXPORTED_FUNCTIONS='["_main","_startAudio"]' \
  -sASSERTIONS=1 \
  -sENVIRONMENT=web

echo "Packaging original PERIHELION visual assets..."
python3 "$EMSDK/upstream/emscripten/tools/file_packager.py" \
  visual.data \
  --preload data \
  --exclude "*.wav" \
  --js-output=visual.js \
  --use-preload-cache \
  --indexedDB-name=PERIHELION_VISUAL

echo "Packaging original PERIHELION audio..."
mapfile -t AUDIO_FILES < <(find data -maxdepth 1 -type f -name '*.wav' -print | sort)
if [[ "${#AUDIO_FILES[@]}" -eq 0 ]]; then
  echo "No original PERIHELION WAV files were found." >&2
  exit 1
fi
python3 "$EMSDK/upstream/emscripten/tools/file_packager.py" \
  audio.data \
  --preload "${AUDIO_FILES[@]}" \
  --js-output=audio.js \
  --use-preload-cache \
  --indexedDB-name=PERIHELION_AUDIO

echo "Web build files:"
ls -lh perihelion.js perihelion.wasm visual.js visual.data audio.js audio.data
