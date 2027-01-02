#!/bin/sh
# Bundles the drawing code into extension/clawd.js. Needs esbuild; pass its path, or have it on the PATH.
cd "$(dirname "$0")" && "${1:-esbuild}" engine.ts --bundle --format=esm --target=firefox128 --charset=utf8 --loader:.json=text --outfile=../extension/clawd.js \
  --banner:js='// Built from src and busy-clawd (MIT, Copyright (c) samyin999, see LICENSE-busy-clawd).'
