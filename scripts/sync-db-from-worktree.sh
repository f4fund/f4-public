#!/bin/bash
# Sync database from a worktree back to main repo
# Usage: ./scripts/sync-db-from-worktree.sh <worktree-name>
#
# This script:
# 1. STOPS the main dev server (critical to avoid corruption)
# 2. Checkpoints the worktree's WAL file
# 3. Removes stale -shm/-wal files from main
# 4. Copies the database to the main repo
# 5. Runs VACUUM and integrity check
# 6. Shows record counts to verify

set -e

WORKTREE_NAME="$1"
REPO_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
WORKTREE_PATH="$REPO_ROOT/.worktrees/$WORKTREE_NAME"
DB_NAME="f4-public.db"

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

if [ -z "$WORKTREE_NAME" ]; then
    echo "Usage: $0 <worktree-name>"
    echo ""
    echo "Available worktrees:"
    ls -1 "$REPO_ROOT/.worktrees" 2>/dev/null || echo "  (none)"
    exit 1
fi

if [ ! -d "$WORKTREE_PATH" ]; then
    echo -e "${RED}Error: Worktree '$WORKTREE_NAME' not found at $WORKTREE_PATH${NC}"
    exit 1
fi

if [ ! -f "$WORKTREE_PATH/$DB_NAME" ]; then
    echo -e "${RED}Error: Database not found at $WORKTREE_PATH/$DB_NAME${NC}"
    exit 1
fi

echo "Syncing database from worktree: $WORKTREE_NAME"
echo ""

# Step 1: Check for and stop processes holding the main database
echo "1. Checking for processes using main database..."
MAIN_DB_PROCS=$(lsof "$REPO_ROOT/$DB_NAME" 2>/dev/null | grep -v "^COMMAND" || true)
if [ -n "$MAIN_DB_PROCS" ]; then
    echo -e "${YELLOW}   Found processes holding the database:${NC}"
    echo "$MAIN_DB_PROCS" | head -5
    echo ""
    echo -e "${YELLOW}   Stopping dev server (port 3000)...${NC}"
    lsof -ti:3000 | xargs kill -9 2>/dev/null || true
    sleep 2

    # Verify processes stopped
    REMAINING=$(lsof "$REPO_ROOT/$DB_NAME" 2>/dev/null | grep -v "^COMMAND" || true)
    if [ -n "$REMAINING" ]; then
        echo -e "${RED}   ERROR: Could not stop all processes using the database${NC}"
        echo "$REMAINING"
        exit 1
    fi
    echo -e "${GREEN}   Dev server stopped${NC}"
else
    echo -e "${GREEN}   No processes holding database${NC}"
fi

# Step 2: Checkpoint worktree WAL
echo "2. Checkpointing worktree WAL file..."
sqlite3 "$WORKTREE_PATH/$DB_NAME" "PRAGMA wal_checkpoint(TRUNCATE);"
echo -e "${GREEN}   Done${NC}"

# Step 3: Remove stale -shm and -wal files from main
echo "3. Removing stale WAL files from main..."
rm -f "$REPO_ROOT/$DB_NAME-shm" "$REPO_ROOT/$DB_NAME-wal"
echo -e "${GREEN}   Removed -shm and -wal files${NC}"

# Step 4: Copy database
echo "4. Copying database to main repo..."
cp "$WORKTREE_PATH/$DB_NAME" "$REPO_ROOT/$DB_NAME"
echo -e "${GREEN}   Copied${NC}"

# Step 5: Run VACUUM and integrity check
echo "5. Running VACUUM and integrity check..."
INTEGRITY=$(sqlite3 "$REPO_ROOT/$DB_NAME" "VACUUM; REINDEX; PRAGMA integrity_check;" 2>&1)
if [ "$INTEGRITY" = "ok" ]; then
    echo -e "${GREEN}   Integrity check: OK${NC}"
else
    echo -e "${RED}   Integrity check FAILED: $INTEGRITY${NC}"
    exit 1
fi

# Step 6: Verify with record counts
echo "6. Verifying data..."
echo ""
sqlite3 "$REPO_ROOT/$DB_NAME" "
SELECT 'Public Deals:' as entity, COUNT(*) as count FROM public_deals
UNION ALL
SELECT 'Waitlist Signups:', COUNT(*) FROM waitlist_signups;
"

echo ""
echo -e "${GREEN}Database synced successfully!${NC}"
echo ""
echo -e "${YELLOW}Note: The dev server was stopped. Run 'npm run dev' to restart.${NC}"
