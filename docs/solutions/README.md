# Compounded Solutions

This directory contains documented solutions to problems encountered during development.
Following the compound engineering practice, every solved problem becomes a reusable pattern.

## Directory Structure

- `patterns/` - Reusable implementation patterns
- `deployment-issues/` - Render deployment fixes
- `r2-issues/` - Cloudflare R2 patterns
- `sync-issues/` - f4-os sync problems
- `ui-bugs/` - Frontend fixes

## Adding a New Solution

When you solve a non-trivial problem, document it here:

1. Create a markdown file in the appropriate category
2. Use this template:

```markdown
# Problem Title

## Problem
Brief description of the issue.

## Root Cause
What caused the problem.

## Solution
How it was fixed.

## Code Changes
Relevant code snippets.

## Prevention
How to avoid this in the future.
```

3. Use the `/compound` workflow to generate documentation automatically.

## Searching Solutions

```bash
# Find patterns by keyword
grep -ri "signed url" docs/solutions/
grep -ri "R2" docs/solutions/
```
