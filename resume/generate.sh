#!/usr/bin/env bash
# Regenerate the downloadable résumé PDFs from resume/print/<key>.html.
#
# Renders each résumé variant's print HTML to a Letter PDF using a headless
# Chromium browser. The default variant (first key of resume.variants) goes to
# public/ where the site serves it; every other one goes to resume/pdf/<key>.pdf.
# Fails when any PDF runs past two pages, after printing them all.
#
# Usage:  npm run resume   (rebuilds the print HTML from content/site.ts first)

set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# Output path comes from `site.resumePdf` so it follows the name in content/.
CONF="$(node --input-type=module -e \
  "import { site, resume } from '$HERE/../content/site.ts'; process.stdout.write(Object.keys(resume.variants)[0] + ' ' + site.resumePdf)")"
read -r DEFAULT PDF_PATH <<< "$CONF"

# Find a Chromium-based browser that supports --print-to-pdf.
CANDIDATES=(
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
  "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser"
  "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge"
  "/Applications/Chromium.app/Contents/MacOS/Chromium"
  "$(command -v google-chrome || true)"
  "$(command -v chromium || true)"
)

BROWSER=""
for c in "${CANDIDATES[@]}"; do
  if [ -n "$c" ] && [ -x "$c" ]; then BROWSER="$c"; break; fi
done

if [ -z "$BROWSER" ]; then
  echo "No Chromium-based browser found. Install Chrome/Brave/Edge/Chromium." >&2
  exit 1
fi

echo "Rendering résumé with: $BROWSER"
mkdir -p "$HERE/pdf"
rm -f "$HERE"/pdf/*.pdf
FAILED=""
for SRC in "$HERE"/print/*.html; do
  KEY="$(basename "$SRC" .html)"
  if [ "$KEY" = "$DEFAULT" ]; then OUT="$HERE/../public${PDF_PATH}"; else OUT="$HERE/pdf/$KEY.pdf"; fi
  "$BROWSER" \
    --headless --disable-gpu --no-pdf-header-footer \
    --run-all-compositor-stages-before-draw --virtual-time-budget=6000 \
    --print-to-pdf="$OUT" "file://$SRC"
  PAGES="$(node -e "process.stdout.write(String((require('fs').readFileSync(process.argv[1],'latin1').match(/\/Type\s*\/Page\b(?!s)/g)??[]).length))" "$OUT")"
  echo "Wrote $OUT ($KEY, $PAGES pages)"
  if [ "$PAGES" -gt 2 ]; then FAILED="$FAILED $KEY ($PAGES pages)"; fi
done

if [ -n "$FAILED" ]; then
  echo "Over two pages:$FAILED" >&2
  exit 1
fi
