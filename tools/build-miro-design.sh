#!/bin/sh
# Miro.Design: builds the Manifesto's v3 scroll story from its source into
# work/miro-design/ (manifesto.js, manifesto.css, assets/), then restamps.
#
#   sh tools/build-miro-design.sh
#
# Source: a local clone of Miro's internal prototype repo (path below, or
# MIRO26_SRC), with marta.fyi's changes on top as untracked files -- local
# only, never pushed there. Built by ~/dev/_src/marta-build/build.ts.
# (Password-locked until 2026-12-02; the lock is in git history.)
set -e
SRC="${MIRO26_SRC:-$HOME/dev/_src/miro26-fall}"
OUT="$HOME/dev/_src/marta-build/out"
SITE="$(cd "$(dirname "$0")/.." && pwd)"
DEST="$SITE/work/miro-design"

(cd "$SRC" && bun ../marta-build/build.ts)

# Asset names carry a content hash, so stale ones go and new ones get new URLs.
rm -rf "$DEST/assets"
cp -R "$OUT/assets" "$DEST/assets"
cp "$OUT/manifesto.js" "$OUT/manifesto.css" "$DEST/"
sh "$SITE/tools/stamp-assets.sh" >/dev/null

# The page's HTML is an empty #root until the build runs: write the story's
# text into it for crawlers and no-JS readers, then refresh sitemap/llms/JSON-LD.
node "$SITE/tools/prerender-miro-design.mjs"
node "$SITE/tools/build-crawl.mjs"
