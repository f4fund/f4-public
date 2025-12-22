---
name: workflows:plan
description: Transform feature descriptions into well-structured project plans with cross-repo awareness
argument-hint: "[feature description, bug report, or improvement idea]"
---

# Plan with Cross-Repo Awareness

Transform feature descriptions into well-structured plans, checking for f4-os dependencies.

## Feature Description

<feature_description> #$ARGUMENTS </feature_description>

## Step 0: Cross-Repo Detection (REQUIRED)

**Before planning, check if this feature involves f4-os:**

Does the feature involve any of these?
- [ ] Receiving new data from f4-os sync
- [ ] Changes to sync endpoint handlers
- [ ] Schema changes to synced tables (`public_deals`, `investors`)
- [ ] New user-facing data that originates in f4-os

### If f4-os is involved:

1. **Read sync contract:**
   ```bash
   cat docs/sync-contract.md
   ```

2. **Check for existing f4-os issue/RFC:**
   - Is there an f4-os issue that drives this work?
   - Is f4-os already sending this data, or will they need to add it?

3. **Note dependencies:**
   - [ ] f4-os issue required: #___
   - [ ] Waiting on f4-os to send data: Yes/No
   - [ ] Schema changes coordinated: Yes/No

---

## Step 1: Search Compound Documentation

Search for relevant patterns in `docs/solutions/`:

```bash
grep -ri "[relevant keywords]" docs/solutions/
ls docs/solutions/*/
```

**Document findings:**
- [ ] Related compound docs found
- [ ] Patterns that apply
- [ ] Previous bugs to avoid

---

## Step 2: Invoke Full Planning Workflow (MANDATORY)

**Use the Skill tool to invoke the plugin workflow:**

1. Use the **Skill tool** with:
   - `skill`: `"compound-engineering:workflows:plan"`
   - `args`: The feature description + cross-repo notes + compound doc references

2. The plugin workflow will:
   - Launch specialized research agents
   - Analyze the codebase
   - Create a high-quality plan

Example:
```
skill: "compound-engineering:workflows:plan"
args: "Feature description...\n\nCross-repo: Depends on f4-os#133\nCompound docs: [list]"
```

---

## Step 3: Add Sync Impact Section

If this feature involves f4-os, ensure the plan includes:

```markdown
## Sync Impact

- **Direction:** f4-os → f4-public
- **Contract Changes:** None / New optional fields / Breaking
- **f4-os Issue:** #___ (dependency)
- **Our Deploy Order:** We deploy first (to receive new fields)

### Schema Changes
- [ ] New column: `fieldName` (type, nullable/default)

### Sync Endpoint Changes
- [ ] Update POST /api/deals/sync to accept new field
```

---

## Decision Tree

```
Does this feature involve data from f4-os?
├── No → Standard planning workflow
└── Yes →
    ├── Check sync contract
    ├── Identify f4-os issue/RFC
    ├── Plan as consumer (we receive)
    └── Include Sync Impact section
```

See `.claude/commands/workflows/cross-repo-hooks.md` for detailed guidance.
