---
name: Cross-Repo Feature
about: Feature that touches both f4-os and f4-public
title: '[CROSS-REPO] '
labels: cross-repo, needs-triage
assignees: ''
---

## Cross-Repo Feature Request

### Primary Repository

- [ ] **f4-os** - This is an architectural/data decision
- [ ] **f4-public** - This is a user-facing feature

### Related Issues

| Repo | Issue | Status |
|------|-------|--------|
| f4-os | #___ | Draft/Open/Closed |
| f4-public | #___ | Draft/Open/Closed |

---

## Summary

<!-- 1-2 sentences describing the feature -->

## Sync Impact Assessment

### Data Flow Direction

- [ ] **f4-os → f4-public only** (read-only on public side)
- [ ] **f4-public → f4-os only** (user-generated data flowing back)
- [ ] **Bidirectional** (data flows both ways)
- [ ] **No sync impact** (isolated to one repo)

### Sync Contract Changes

- [ ] No changes to sync contract
- [ ] New fields in existing sync endpoint
- [ ] New sync endpoint required
- [ ] **Breaking change** to existing sync contract

### Schema Changes

| Repo | Table(s) Affected | Change Type |
|------|-------------------|-------------|
| f4-os | | add/modify/delete |
| f4-public | | add/modify/delete |

---

## Implementation Checklist

### Planning Phase
- [ ] RFC approved in primary repo (if architectural)
- [ ] Sync contract version documented
- [ ] Data ownership rules defined (who wins on conflict?)
- [ ] Implementation issue created in secondary repo

### Development Phase
- [ ] Schema changes coordinated (migrations in both repos)
- [ ] Sync contract backward compatible (or coordinated deploy)
- [ ] `/sync-check` agent run before PR
- [ ] Integration tested across both repos

### Deployment Phase
- [ ] Deploy order documented (which repo first?)
- [ ] Rollback plan for each repo
- [ ] Verification queries ready

---

## Acceptance Criteria

<!-- What must be true for this feature to be complete? -->

- [ ] ...

---

## Technical Notes

### Sync Contract Version

```
Current: v1
Proposed: v1.1 (backward compatible) / v2 (breaking)
```

### Data Ownership

| Field | Owner | Conflict Resolution |
|-------|-------|---------------------|
| | f4-os / f4-public / user | last-write-wins / f4-os-wins / user-wins |

### Deploy Sequence

1. [ ] f4-os: ...
2. [ ] f4-public: ...
3. [ ] Verification: ...
