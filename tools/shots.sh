#!/bin/sh
# tools/shots.sh <outdir> <w> <h> <seconds,...> [level id]: development build, then replay pictures
# tools/shots.sh snap <level id> <out prefix> "x,y,side,flower,flower..." ...: pictures of chosen places with those flowers awake
# Set PORT to run several at once.
PORT=${PORT:-5191}; D=/tmp/devbuild-$PORT
cd "$(dirname "$0")/.." && NODE_ENV=development flock /tmp/lampling-build.lock npx vite build --mode development --outDir $D --emptyOutDir --minify false >/tmp/build-$PORT.log 2>&1 || { tail /tmp/build-$PORT.log; exit 1; }
python3 -m http.server $PORT -d $D >/dev/null 2>&1 & P=$!; sleep 1
if [ "$1" = snap ]; then shift; node tools/snap.cjs $PORT "$@"; else node tools/shoot.cjs $PORT "$@"; fi; kill $P
