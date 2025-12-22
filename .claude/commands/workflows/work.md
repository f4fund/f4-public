---
name: workflows:work
description: Execute work plans efficiently with cross-repo sync awareness
argument-hint: "[plan file, specification, or todo file path]"
---

# Work with Cross-Repo Awareness

Execute a work plan efficiently, checking sync compliance before completion.

## Input Document

<input_document> #$ARGUMENTS </input_document>

## Step 0: Pre-Work Cross-Repo Check

**Before starting, check for f4-os dependencies:**

1. **Read the plan's Sync Impact section** (if present)
2. **Verify f4-os readiness:**
   - If waiting on f4-os changes, are they deployed?
   - Is the sync contract version compatible?

```bash
cat docs/sync-contract.md | head -20  # Check current version
```

3. **If blocked by f4-os:**
   - Stop and notify user
   - Work can't proceed until f4-os is ready

---

## Step 1: Search Compound Documentation

Extract keywords from the plan and search:

```bash
grep -ri "[keyword]" docs/solutions/
```

Document applicable patterns before proceeding.

---

## Step 2: Invoke Full Work Workflow (MANDATORY)

**Use the Skill tool to invoke the plugin workflow:**

1. Use the **Skill tool** with:
   - `skill`: `"compound-engineering:workflows:work"`
   - `args`: The input document path + compound doc references

2. The plugin workflow will:
   - Parse the plan and create todos
   - Execute implementation with quality checks
   - Run verification

---

## Step 3: Pre-PR Sync Compliance Check

**Before creating a PR**, if you modified sync-related files:

### 3.1 Run Sync Check

```bash
/sync-check
```

### 3.2 Handle Results

| Result | Action |
|--------|--------|
| PASS | Proceed to PR |
| WARNING | Document in PR, acceptable to proceed |
| FAIL (BREAKING) | Stop, coordinate with f4-os first |

### 3.3 Add to PR Description

```markdown
## Sync Impact

- [x] `/sync-check` passed
- [x] f4-os dependency: f4-os#___ (already deployed)
- [x] Schema changes: Added `newField` column with default

### Testing
- Tested with mock f4-os payload
- Verified backward compatibility
```

---

## Step 4: Create Draft PR

```bash
git push -u origin <branch-name>
gh pr create --draft --title "feat: description" --body "..."
```

When ready for review:
```bash
gh pr ready
```

---

## Step 5: Deployment Coordination

If this involves sync changes:

1. **Confirm f4-os status:**
   - Are they waiting on us to deploy first?
   - Or are we waiting on them?

2. **Deploy order for new fields:**
   - We deploy first (add column, update route)
   - f4-os deploys second (starts sending data)

3. **Verify after deploy:**
   - Check sync endpoint logs
   - Verify data appears correctly

---

## Post-Implementation: Compound Back

After completing the work:

- [ ] Did you solve a non-trivial problem?
- [ ] Did you discover a useful pattern?
- [ ] Did cross-repo coordination teach you something?

If yes: Run `/compound-engineering:workflows:compound` to capture knowledge.

---

See `.claude/commands/workflows/cross-repo-hooks.md` for detailed guidance.
