#!/bin/sh
set -eu
cd "$(dirname "$0")"
PUPPETEER_SKIP_DOWNLOAD=true npm ci --no-audit --no-fund
echo '{"targetdir":"pxt-microbit"}' > node_modules/pxtcli.json
node_modules/.bin/pxt install
PXT_COMPILE_SWITCHES=csv-mbcodal node_modules/.bin/pxt build
node export.mjs
