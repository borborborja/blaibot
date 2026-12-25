#!/bin/sh
set -eu
mkdir -p dist
node --input-type=module -e 'import {verifyReceiver} from "./receiver.mjs"; import {readFileSync} from "node:fs"; await verifyReceiver(readFileSync("web/BlaiBot.hex"))'
rm -rf dist/voice
cp -R web/. dist/
cp node_modules/@fontsource-variable/nunito/files/nunito-latin-wght-normal.woff2 dist/nunito.woff2
cp -R node_modules/scratch-blocks/media dist/
node_modules/.bin/esbuild app.mjs --alias:scratch-blocks=./node_modules/scratch-blocks/src/index.ts --alias:scratch-l10n/locales/blocks-msgs.js=./ca.mjs --loader:.hex=binary --bundle --minify --outfile=dist/app.js
node offline.mjs
