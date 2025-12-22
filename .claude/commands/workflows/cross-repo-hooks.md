# Cross-Repo Workflow Hooks

This document defines how the standard compound-engineering workflows should be extended when working on cross-repo features.

## Integration Points

The standard workflows (`/workflows:plan`, `/workflows:work`, `/workflows:review`) should automatically detect and handle cross-repo concerns.

---

## `/workflows:plan` Extensions

### Detection

During planning, detect if the feature involves sync by checking for:
- References to f4-os in the feature description
- Keywords: "sync", "publish", "bidirectional", "f4-os"
- Schema changes to tables that are synced (`public_deals`, `investors`)

### Additional Planning Steps

When sync is involved, add these steps to the standard plan workflow:

1. **Read sync contract**
   ```
   Read docs/sync-contract.md
   ```

2. **Determine sync impact**
   - Is this a new field in an existing sync?
   - Is this a new sync endpoint?
   - Is this a breaking change?

3. **Check for f4-os dependencies**
   - Does this require changes in f4-os first?
   - Is there an existing f4-os RFC/issue to reference?

4. **Add Sync Impact section to plan**
   ```markdown
   ## Sync Impact

   - **Direction:** f4-os → f4-public
   - **Contract Changes:** None / New optional fields / Breaking
   - **f4-os Issue:** #___ (or "N/A" or "To be created")
   - **Deploy Order:** f4-public first (we receive), then f4-os (they send)

   ### Schema Changes
   - [ ] New column in `public_deals`: `fieldName` (type, nullable)

   ### Sync Endpoint Changes
   - [ ] Accept new field in POST /api/deals/sync
   ```

5. **Create linked issue if needed**
   If contract changes require f4-os work, note that an issue should be created there.

---

## `/workflows:work` Extensions

### Pre-Work Check

Before starting implementation, if the plan has a "Sync Impact" section:

1. Verify any f4-os dependencies are resolved
2. Confirm f4-os issue exists (if needed)
3. Check current sync contract version

### During Work

When modifying sync-related files:
- `src/db/schema.ts` - Check if table is synced
- `src/app/api/*/sync/route.ts` - Verify contract compliance

### Pre-Completion Check

Before marking work complete:

```bash
/sync-check
```

If sync-check fails:
- **BREAKING issues**: Stop, create f4-os issue, coordinate
- **WARNING issues**: Document in PR, can proceed with acknowledgment

### PR Description Addition

Add to PR description:

```markdown
## Sync Impact

- [x] `/sync-check` passed
- [ ] f4-os issue created: #___
- [ ] Deploy order: f4-public first

### Testing
- Tested with mock f4-os payload
- Verified backward compatibility with v1 contract
```

---

## `/workflows:review` Extensions

### Automatic Flagging

During review, automatically flag PRs that modify:
- `src/db/schema.ts`
- `src/app/api/*/sync/route.ts`
- `drizzle/*.sql`

### Additional Review Checks

When sync-related changes detected:

1. **Run sync-compliance agent**
   ```
   Use .claude/agents/sync-compliance.md
   ```

2. **Check for paired PR**
   - If breaking changes, is there a linked f4-os PR?
   - Is deploy order documented?

3. **Verify contract compliance**
   - New fields have defaults or are nullable
   - Removed fields are handled gracefully
   - No hardcoded f4-os URLs

### Review Output Addition

Add to review findings:

```markdown
## Cross-Repo Compliance

### Sync Check Results
- [x] Schema backward compatible
- [x] Contract version appropriate
- [ ] WARNING: New required field without default

### Action Items
- Create f4-os issue for sending this field
- Update docs/sync-contract.md after f4-os PR merged
```

---

## Decision Tree

```
Is this feature cross-repo?
├── No → Use standard workflows
└── Yes →
    ├── Plan: Add Sync Impact section
    ├── Work: Run /sync-check before PR
    └── Review: Run sync-compliance agent

Does it require sync contract changes?
├── No → Proceed normally
├── New optional fields →
│   ├── We deploy first (add column)
│   └── Then f4-os deploys (sends data)
└── Breaking changes →
    ├── Create f4-os issue
    ├── Bump contract version
    ├── Coordinate deployment
    └── Block PR until f4-os ready
```

---

## Quick Reference

| Situation | Action |
|-----------|--------|
| New field from f4-os | Add nullable column, update route, we deploy first |
| Field we want from f4-os | Create f4-os issue, wait for them |
| Removing field dependency | Verify unused, they can remove after grace |
| Breaking contract change | Full coordination, version bump, paired PRs |
| User-editable field | Track provenance, respect user corrections |
