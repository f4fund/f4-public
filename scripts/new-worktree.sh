#!/bin/bash
set -e

# Wrapper script for creating git worktrees that ensures we always branch from origin/main
# This prevents stale local main issues that cause merge conflicts

if [ -z "$1" ]; then
  echo "Usage: ./scripts/new-worktree.sh <feature-name>"
  echo ""
  echo "Examples:"
  echo "  ./scripts/new-worktree.sh waitlist-improvements"
  echo "  ./scripts/new-worktree.sh deck-viewer-v2"
  exit 1
fi

FEATURE_NAME="$1"
BRANCH_NAME="feature/${FEATURE_NAME}"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(dirname "$SCRIPT_DIR")"
WORKTREES_DIR="${REPO_ROOT}/.worktrees"
WORKTREE_PATH="${WORKTREES_DIR}/${FEATURE_NAME}"

# Ensure .worktrees directory exists
mkdir -p "$WORKTREES_DIR"

# Check if worktree already exists
if [ -d "$WORKTREE_PATH" ]; then
  echo "Error: Worktree already exists at ${WORKTREE_PATH}"
  echo "To remove it: git worktree remove ${WORKTREE_PATH}"
  exit 1
fi

# Check if branch already exists
if git show-ref --verify --quiet "refs/heads/${BRANCH_NAME}"; then
  echo "Error: Branch ${BRANCH_NAME} already exists"
  echo "To delete it: git branch -D ${BRANCH_NAME}"
  exit 1
fi

echo "Fetching latest from origin/main..."
git fetch origin main

echo "Creating worktree at ${WORKTREE_PATH} from origin/main..."
git worktree add "${WORKTREE_PATH}" -b "${BRANCH_NAME}" origin/main

echo ""
echo "Worktree created successfully!"
echo "  Path:   ${WORKTREE_PATH}"
echo "  Branch: ${BRANCH_NAME}"
echo ""
echo "Next steps:"
echo "  cd .worktrees/${FEATURE_NAME}"
echo "  npm install"
echo ""
