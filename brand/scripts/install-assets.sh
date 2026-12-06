#!/usr/bin/env bash
# Installs the Gleamio brand assets from brand/final/ into public/ and regenerates
# the inline React logo (components/brand/GleamioLogo.tsx). Safe to re-run.
# Usage: bash brand/scripts/install-assets.sh
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
SRC="$ROOT/brand/final"
PUB="$ROOT/public"

# Favicons, touch icons, manifest icons, social card
cp "$SRC/favicon.svg" "$SRC/safari-pinned-tab.svg" "$PUB/"
for f in favicon.ico favicon-16x16.png favicon-32x32.png favicon-48x48.png apple-touch-icon.png \
         android-chrome-192x192.png android-chrome-512x512.png maskable-icon-512x512.png og-image-1200x630.png; do
  cp "$SRC/png/$f" "$PUB/$f"
done

# Logo files for external use (email, press, partners)
mkdir -p "$PUB/branding"
for f in logo-horizontal-on-navy logo-horizontal-on-ivory logo-horizontal-gold-ivory logo-horizontal-navy-gold \
         logo-stacked-on-navy logo-stacked-on-ivory logo-mono-navy logo-mono-white \
         mark-gold mark-navy mark-on-navy mark-on-ivory; do
  cp "$SRC/$f.svg" "$PUB/branding/$f.svg"
done

# Retired Cleaning Ninja assets (no longer referenced)
rm -f "$PUB/og-logo-card-1200x630.png" "$PUB/favicon-64x64.png"
for f in logo-compact-dark logo-compact-light logo-dark logo-light logo-mark-black logo-mark-primary \
         logo-mark-white social-avatar-dark social-avatar-light wordmark-dark wordmark-light; do
  rm -f "$PUB/branding/$f.svg"
done
rm -f "$PUB/branding/brand-tokens.json"

node "$ROOT/brand/scripts/gen-logo-component.mjs"
echo "Gleamio assets installed."
