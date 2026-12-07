#!/usr/bin/env bash
# Builds the web preview and publishes it to the gh-pages branch (GitHub Pages).
# Live at: https://abhinav-git44.github.io/StreetBite/
set -euo pipefail
EXPO_OFFLINE=1 npm run export:web
rm -f dist/metadata.json
touch dist/.nojekyll   # keep assets/node_modules/* (fonts) from being dropped by Jekyll
TMP=$(mktemp -d)
cp -r dist/. "$TMP"/
cd "$TMP"
git init -q -b gh-pages
git add -A
git commit -q -m "Deploy StreetBite web preview"
git push -f "$(git -C "$OLDPWD" remote get-url origin)" gh-pages
echo "Deployed: https://abhinav-git44.github.io/StreetBite/"
