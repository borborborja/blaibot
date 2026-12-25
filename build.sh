#!/bin/sh
set -eu
mkdir -p dist
cp web/* dist/
cp -R node_modules/scratch-blocks/media dist/
node_modules/.bin/esbuild app.mjs --alias:scratch-blocks=./node_modules/scratch-blocks/src/index.ts --alias:scratch-l10n/locales/blocks-msgs.js=./ca.mjs --bundle --minify --outfile=dist/app.js
