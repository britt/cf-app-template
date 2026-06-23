#!/usr/bin/env bash
# One-time Cloudflare provisioning for `bun run deploy` to work end-to-end.
#
# Creates the production + preview D1 databases and writes their ids into
# packages/web/wrangler.jsonc (replacing the REPLACE_WITH_* placeholders).
# The api-worker and greeting-workflow packages need no external resources and
# deploy as-is.
#
# Prereqs: authenticated wrangler (`bunx wrangler login`) or CLOUDFLARE_API_TOKEN
# + CLOUDFLARE_ACCOUNT_ID in the environment.
#
# Usage: bun run setup   (or: bash scripts/setup-cloudflare.sh)
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
WRANGLER_CONFIG="$ROOT/packages/web/wrangler.jsonc"

PROD_DB="app-db"
PREVIEW_DB="app-db-preview"

# Extract the "database_id": "..." that wrangler prints after creating a DB.
create_db() {
  local name="$1"
  echo "Creating D1 database: $name" >&2
  local output
  output="$(bunx wrangler d1 create "$name" 2>&1 || true)"
  echo "$output" >&2
  # Match a UUID on the line that mentions database_id.
  echo "$output" | grep -oE '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}' | head -n1
}

patch_id() {
  local placeholder="$1" id="$2"
  if [ -z "$id" ]; then
    echo "!! Could not determine an id for $placeholder — it may already exist." >&2
    echo "   Run 'bunx wrangler d1 list' and paste the id into $WRANGLER_CONFIG." >&2
    return
  fi
  # Portable in-place sed (works on both GNU and BSD/macOS sed).
  sed -i.bak "s/$placeholder/$id/" "$WRANGLER_CONFIG" && rm -f "$WRANGLER_CONFIG.bak"
  echo "Set $placeholder -> $id" >&2
}

PROD_ID="$(create_db "$PROD_DB")"
PREVIEW_ID="$(create_db "$PREVIEW_DB")"

patch_id "REPLACE_WITH_D1_DATABASE_ID" "$PROD_ID"
patch_id "REPLACE_WITH_PREVIEW_D1_DATABASE_ID" "$PREVIEW_ID"

echo "" >&2
echo "Done. Next:" >&2
echo "  cd packages/web && bun run db:migrate:remote   # apply migrations to prod D1" >&2
echo "  bun run deploy                                  # deploy every package" >&2
