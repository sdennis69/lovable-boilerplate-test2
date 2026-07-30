#!/usr/bin/env bash
# ============================================================
# new-client.sh — seed a Lovable-created repo with the boilerplate
# ============================================================
# Lovable cannot import an existing GitHub repo; it always creates
# a NEW empty-ish repo when you connect a project. But Lovable DOES
# two-way sync, so we simply overwrite that new repo's synced branch
# with this boilerplate.
#
# WORKFLOW:
#   1. In Lovable: create a new project → Project settings → Git →
#      GitHub → Connect. Lovable creates a repo, e.g. "client-acme".
#   2. Run this script:
#         ./new-client.sh client-acme
#      (optionally: ./new-client.sh <repo-name> <github-owner> <branch>)
#   3. Back in Lovable, the boilerplate code syncs in. Connect the
#      client's Supabase project and run supabase/migrations/0001_init.sql.
#
# Requirements: git installed and authenticated with GitHub
# (via `gh auth login`, SSH keys, or a credential helper).
# ============================================================

set -euo pipefail

BOILERPLATE_REPO="sdennis69/lovable-boilerplate"

REPO_NAME="${1:-}"
OWNER="${2:-sdennis69}"
BRANCH="${3:-main}"

if [[ -z "$REPO_NAME" ]]; then
  echo "Usage: ./new-client.sh <lovable-repo-name> [github-owner] [branch]"
  echo "Example: ./new-client.sh client-acme-plumbing"
  exit 1
fi

TARGET="https://github.com/${OWNER}/${REPO_NAME}.git"
WORKDIR="$(mktemp -d)"
trap 'rm -rf "$WORKDIR"' EXIT

echo "==> Cloning boilerplate (${BOILERPLATE_REPO})..."
git clone --depth 1 "https://github.com/${BOILERPLATE_REPO}.git" "$WORKDIR/site"
cd "$WORKDIR/site"

echo "==> Re-initializing history for the client project..."
rm -rf .git
git init -b "$BRANCH" -q
git add -A
git commit -q -m "Seed project from lovable-boilerplate"

echo "==> Force-pushing to ${TARGET} (branch: ${BRANCH})..."
git remote add origin "$TARGET"
git push --force origin "$BRANCH"

echo ""
echo "Done. Next steps:"
echo "  1. Open the project in Lovable — the boilerplate will sync in."
echo "     (Make sure Lovable's active synced branch is '${BRANCH}'.)"
echo "  2. Connect the client's Supabase project in Lovable."
echo "  3. Run supabase/migrations/0001_init.sql in the Supabase SQL Editor."
echo "  4. Swap the brand palette in src/styles/theme.css."
