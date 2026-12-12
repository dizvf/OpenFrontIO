#!/bin/sh
set -eu
BEACON_BUILD=$(git rev-parse HEAD) node_modules/.bin/vite build
rm -rf static/press static/ads.txt static/terms-of-service.html static/privacy-policy.html
find static -size +24M -type f -exec sh -c 'split -b 20M "$1" "$1.part" && rm "$1"' _ {} \;
