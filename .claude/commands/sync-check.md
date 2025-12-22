# /sync-check

Validate cross-repo sync compliance before committing changes that affect the f4-os ↔ f4-public sync layer.

## When to Use

Run this command:
- Before creating a PR that modifies `src/db/schema.ts`
- Before creating a PR that modifies `src/app/api/*/sync/route.ts`
- When planning features that involve data sync
- As part of `/workflows:review` for sync-affecting PRs

## What It Checks

1. **Schema Compatibility** - Do schema changes break the sync contract?
2. **Sync Contract** - Are sync endpoints backward compatible?
3. **Data Ownership** - Are ownership rules being respected?
4. **Migration Coordination** - Are migrations coordinated with f4-os?
5. **Cross-Repo References** - Are there hardcoded assumptions?

## Usage

```bash
/sync-check              # Check current changes
/sync-check --verbose    # Show detailed validation steps
/sync-check --fix        # Suggest fixes for issues found
```

## Implementation

Invoke the `sync-compliance` agent:

```
Use the sync-compliance agent at .claude/agents/sync-compliance.md to validate the current state of the codebase.

Focus on:
1. Any uncommitted changes to schema.ts
2. Any uncommitted changes to sync endpoints
3. Any pending migrations in drizzle/
4. Cross-references to f4-os

Output a PASS/FAIL report with specific issues and fixes.
```

## Integration with Workflows

### Automatic Triggers

The `/workflows:work` and `/workflows:review` commands should automatically run `/sync-check` when they detect changes to:
- `src/db/schema.ts`
- `src/app/api/*/sync/route.ts`
- `drizzle/*.sql`

### Blocking Behavior

- **FAIL with BREAKING issues** → Block PR, require fixes
- **FAIL with WARNING issues** → Allow PR, require acknowledgment
- **PASS** → Proceed normally

## Example Output

```
## Sync Compliance Check

### Files Analyzed
- src/db/schema.ts (modified)
- src/app/api/deals/sync/route.ts (unchanged)
- drizzle/0003_add_investor_bio.sql (new)

### Results: PASS with WARNINGS

#### Warnings

1. **New nullable column added**
   - File: `src/db/schema.ts:67`
   - Column: `investorBio` (nullable text)
   - Impact: f4-os sync will work, but field will be null until f4-os sends it
   - Action: Coordinate with f4-os to add this field to sync payload

### Recommendations

- Create issue in f4-os: "Add investorBio to investor sync payload"
- Link: f4-public#XX depends on f4-os#YY

### Proceed with PR? Yes (warnings only, no breaking changes)
```
