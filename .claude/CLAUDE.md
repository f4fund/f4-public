# F4-Public Project Configuration

## Project Overview

**F4-Public** is the public-facing companion to [f4-os](../f4-os), designed for sharing curated deal pages with external investors. It exposes selected functionality from f4-os via shareable URLs (e.g., `os.f4.fund/patina-x7k9`).

**Relationship to f4-os:**
- f4-os = Internal VC deal management (local, full data)
- f4-public = Public platform for deal sharing and investor network
- Data flows **bidirectionally**: f4-os ↔ f4-public
- Separate databases with sync mechanisms in both directions

**Target Audience:**
- External investors viewing and claiming deals
- VCs managing their investor profiles
- Startups submitting for consideration (future)
- Scouts and network participants (future)

---

## Architecture Evolution

> **Note:** This section describes the **vision and roadmap**, not current implementation.
> Use these guidelines when designing new features to ensure they align with the long-term architecture.

### Phase 1: Read-Only Deal Sharing (Current)
- f4-os publishes curated deals → f4-public displays them
- One-way sync via authenticated POST to `/api/deals/sync`
- No user accounts on f4-public
- Waitlist captures investor interest

### Phase 2: Investor Profile Management (Next)
- VCs can view and **edit their own investor profiles**
- Profile data flows back to f4-os for matching engine
- Requires: authentication, user accounts, profile ownership

### Phase 3: Startup Self-Submission (Future)
- Startups can submit themselves into the system
- Submission → review → approval workflow
- Data flows back to f4-os as new company/deal records

### Phase 4: Social Dealflow Network (Future)
- VCs share deals with each other
- Scout network for deal sourcing
- External account creation (applications to join)
- Social graph of investor relationships

### Bidirectional Sync Model

```
┌─────────────────────────────────────────────────────────────┐
│                    f4-os (Internal)                          │
│  - Source of truth for F4's own data                        │
│  - Matching engine, research, intelligence                  │
│  - Receives corrections/updates from f4-public              │
└─────────────────────┬───────────────────────────────────────┘
                      │
         ┌────────────┴────────────┐
         │    Sync Layer           │
         │  - Deal publish (→)     │
         │  - Profile updates (←)  │
         │  - Submissions (←)      │
         │  - Conflict resolution  │
         └────────────┬────────────┘
                      │
┌─────────────────────┴───────────────────────────────────────┐
│                    f4-public (External)                      │
│  - User-facing profiles and deal pages                      │
│  - VCs can correct their own profile data                   │
│  - Startups can submit (with moderation)                    │
│  - External users may create accounts                       │
└─────────────────────────────────────────────────────────────┘
```

### Key Design Decisions (To Be Made)

| Decision | Options | Considerations |
|----------|---------|----------------|
| **Profile ownership** | F4-owned vs. user-owned | Who can override whom? |
| **Edit approval** | Immediate vs. moderated | Trust level by user type |
| **Conflict resolution** | Last-write-wins vs. merge | What if f4-os and user disagree? |
| **Account creation** | Invite-only vs. open | Spam/abuse prevention |
| **Data provenance** | Track source of each field | Audit trail for corrections |

### Design for Extensibility Now

When building features, consider:
1. **User context** - Will this need per-user permissions later?
2. **Edit history** - Should changes be versioned?
3. **Ownership** - Who "owns" this data long-term?
4. **Sync direction** - Will this data need to flow back to f4-os?

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js 16, React 19, TypeScript |
| Styling | Tailwind CSS v4 |
| Database | SQLite + Drizzle ORM |
| Storage | Cloudflare R2 (deck slides) |
| Deployment | Render |
| Testing | Vitest |

---

## Project Structure

```
f4-public/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── [slug]/page.tsx     # Dynamic deal page
│   │   ├── api/
│   │   │   ├── waitlist/       # Email capture
│   │   │   ├── deals/sync/     # Sync from f4-os
│   │   │   └── deck/           # Slide URL generation
│   │   └── layout.tsx
│   ├── components/
│   │   ├── DeckViewer.tsx      # Slide viewer
│   │   ├── InsightPanels.tsx   # Product/Traction/DNA
│   │   └── WaitlistForm.tsx    # Email signup
│   ├── db/
│   │   ├── schema.ts           # Drizzle schema
│   │   └── index.ts            # DB instance
│   └── lib/
│       └── r2.ts               # R2 signed URLs
├── drizzle/                    # Migrations
├── scripts/
│   ├── new-worktree.sh         # Create feature worktree
│   ├── sync-db-from-worktree.sh
│   └── seed-test-deal.ts       # Dev seeding
├── tests/
│   ├── unit/
│   └── integration/
└── docs/
    └── solutions/              # Compounded learnings
```

---

## Development Workflow

### Starting the Server

```bash
npm run dev  # Next.js on port 3000
```

### Git Worktrees (Preferred)

Always use worktrees for feature development to avoid main branch conflicts:

```bash
# Create new worktree
./scripts/new-worktree.sh <feature-name>
# Creates: .worktrees/<feature-name> with branch feature/<feature-name>

cd .worktrees/<feature-name>
# ... develop, commit, push, create PR

# Sync database if needed
./scripts/sync-db-from-worktree.sh <feature-name>
```

### Branch Naming

- Features: `feature/<description>`
- Bug fixes: `fix/<description>`
- Refactors: `refactor/<description>`

### Draft PR Workflow

Save CI minutes by using draft PRs:

```bash
gh pr create --draft --title "feat: my feature"
git push
# When ready:
gh pr ready  # Triggers Claude Code review
```

---

## Database

### Schema Overview

**`public_deals`** - Curated deal data synced from f4-os:
- Slug-based routing (`patina-x7k9`)
- JSON panels: `productInsights`, `tractionInsights`, `investmentDna`, `teamInfo`
- Deck metadata: `deckSlideCount`, `deckR2Prefix`
- Visibility: `isPublished`, `viewCount`

**`waitlist_signups`** - Investor interest capture:
- Email, name, company, role
- Source tracking (which deal page)

### Drizzle Commands

```bash
npm run db:generate  # Generate migrations
npm run db:migrate   # Apply migrations
npm run seed         # Seed test data
```

### SQLite Best Practices

- WAL mode enabled for concurrency
- Checkpoint before copying: `sqlite3 f4-public.db "PRAGMA wal_checkpoint(TRUNCATE);"`
- Database NOT tracked in git

---

## Credentials Management

Use the system keychain (like f4-os):

```bash
npm run credentials:list
npm run credentials:set R2_ACCESS_KEY_ID <value>
npm run credentials:get SYNC_SECRET
npm run credentials:delete <key>
```

**Required Credentials:**
- `R2_ACCOUNT_ID` - Cloudflare account
- `R2_ACCESS_KEY_ID` - R2 API key
- `R2_SECRET_ACCESS_KEY` - R2 secret
- `SYNC_SECRET` - Auth for f4-os sync API

**Fallback:** `.env.local` for local dev (never committed)

---

## Data Visibility & Ownership

> **Note:** Investor profile editing and data flow rules are **future capabilities**.
> Currently only deal publishing (f4-os → f4-public) is implemented.

### Deal Data (Read-Only for External Users)

| Published | Hidden |
|-----------|--------|
| Deck slides (via R2) | Email/call insights |
| Product description | Timeline events |
| Traction highlights (deck-derived) | Founder contact info |
| Team names and titles | Internal notes |
| Investment DNA visualization | Research sources |
| Funding round, target raise | |

### Investor Profile Data (Editable by Owner)

| Field | Source | Editable By |
|-------|--------|-------------|
| Name, firm, title | f4-os or user | Owner |
| Check size range | f4-os or user | Owner |
| Stage preferences | f4-os or user | Owner |
| Sector focus | f4-os or user | Owner |
| Portfolio companies | f4-os research | Owner can correct |
| Contact info | User-provided | Owner only |
| Bio/description | User-provided | Owner only |

### Data Flow Rules

1. **F4-owned data** (deals, research) - Flows f4-os → f4-public only
2. **User-owned data** (their profile) - Can flow f4-public → f4-os
3. **Corrections** - User edits override f4-os data for their own profile
4. **Provenance** - Track source of each field for audit

### Security Model

- URLs use hybrid slugs (`company-x7k9`) - readable + 4-char random suffix
- No `/deals` index page (not enumerable)
- `robots.txt` blocks indexing
- R2 access via signed URLs (1-hour expiry)
- Rate limiting on API endpoints
- User actions require authentication (when accounts exist)

---

## API Patterns

Follow f4-os conventions for consistency:

### Pagination
```typescript
const response = {
  data: items,
  totalCount: 100,
  page: 1,
  pageSize: 20,
  hasMore: true,
}
```

### Error Responses
```typescript
return NextResponse.json({ error: 'Description' }, { status: 4xx })
```

### Sync Endpoints

**Inbound (f4-os → f4-public):**
- POST `/api/deals/sync` - Publish deals
- POST `/api/investors/sync` - Publish investor profiles
- Requires `Authorization: Bearer ${SYNC_SECRET}`

**Outbound (f4-public → f4-os) [Future]:**
- POST `/api/corrections/submit` - Profile corrections from VCs
- POST `/api/submissions/startup` - New startup submissions
- Webhook or polling model TBD

### Authentication Strategy [Future]

When user accounts are added:
- OAuth/SSO (LinkedIn recommended for VCs)
- Magic link as fallback
- Session-based auth with httpOnly cookies
- Role-based permissions: `investor`, `startup`, `scout`, `admin`

---

## Testing

### Framework: Vitest

```bash
npm run test          # Watch mode
npm run test:ui       # UI mode for debugging
npm run test:run      # Single run (CI)
```

### Test Organization

```
tests/
├── unit/             # Isolated function tests
│   └── r2.test.ts
├── integration/      # API + database tests
│   └── waitlist.test.ts
└── e2e/              # Playwright browser tests
```

### Test Before Commit

```bash
npm run build && npm run test:run
```

---

## Component Patterns

### Client Components

Use `'use client'` directive for interactive features:
- DeckViewer (keyboard navigation, state)
- WaitlistForm (form state, submission)
- InsightPanels (expandable sections)

### Server Components

Default for data fetching:
- Deal pages fetch from DB
- Generate signed R2 URLs server-side
- Pass pre-fetched data to client components

### Styling

- Tailwind CSS for utilities
- CSS-in-JSX (`<style jsx>`) for component-specific styles
- CSS variables for theming (dark theme default)

---

## Compound Engineering Workflows

Use the same workflows as f4-os:

### `/plan` - Design before implementing
Transform feature ideas into structured plans with verification criteria.

### `/work` - Execute with quality
Implement plans step-by-step, maintaining code quality.

### `/review` - Exhaustive analysis
Multi-agent code review for PRs.

### `/compound` - Document learnings
After solving problems, document patterns in `docs/solutions/`.

### Solution Categories

```
docs/solutions/
├── patterns/           # Reusable implementations
├── deployment-issues/  # Render-specific fixes
├── r2-issues/          # Cloudflare R2 patterns
├── sync-issues/        # f4-os sync problems
└── ui-bugs/            # Frontend fixes
```

---

## Deployment

### Render Configuration

`render.yaml` blueprint:
- Build: `npm install && npm run db:migrate && npm run build`
- Start: `npm run start`
- Persistent disk for SQLite at `/data`

### Environment Variables (Render)

```
DATABASE_URL=file:/data/f4-public.db
R2_ACCOUNT_ID=<from-cloudflare>
R2_ACCESS_KEY_ID=<from-cloudflare>
R2_SECRET_ACCESS_KEY=<from-cloudflare>
R2_BUCKET_NAME=f4-public-decks
SYNC_SECRET=<shared-with-f4-os>
```

### Pre-deployment Checklist

- [ ] Schema migrations applied
- [ ] All credentials set in Render dashboard
- [ ] R2 CORS configured for production domain
- [ ] robots.txt blocking crawlers

---

## Relationship to Issue #133

The architecture in f4-os issue #133 (`RFC: F4-OS Public Deal Page Migration`) is **provisional**. Key decisions that may evolve:

- Sync mechanism (push from f4-os vs. pull API)
- Data freshness strategy
- Analytics implementation
- Founder consent workflow

When in doubt, check the current state of issue #133 and ask for clarification.

---

## Code Search

### Use ast-grep for Code Structure

```bash
# Find React components
ast-grep -p 'export function $COMP($PROPS) { $$$BODY }' -l tsx

# Find API routes
ast-grep -p 'export async function $METHOD(request: Request)' -l typescript

# Find useState usage
ast-grep -p 'useState($INIT)' -l typescript
```

### Use Grep for Text Content

```bash
# Search logs, markdown, config
Grep pattern="error" path="logs/"
Grep pattern="TODO" glob="*.ts"
```

---

## Cross-Repo Coordination (f4-os ↔ f4-public)

### Architecture

f4-public is the **public-facing companion** to f4-os. Data flows bidirectionally:

```
f4-os (Hub)                         f4-public (Spoke)
├── Source of truth                 ├── User-facing display
├── Owns sync contract              ├── Consumes sync data
├── RFC/architecture issues         ├── Implementation issues
└── Sends: deals, profiles          └── Sends: corrections (future)
```

### Issue Management

**Where issues live:**

| Issue Type | Primary Repo | References |
|------------|--------------|------------|
| RFC/Architecture decisions | f4-os | Links to f4-public impl |
| Sync contract changes | f4-os | Creates f4-public issue |
| User-facing features | f4-public | Links to f4-os RFC |
| Schema changes (synced tables) | Both | Coordinated PRs |

**Use the cross-repo template:** `.github/ISSUE_TEMPLATE/cross-repo-feature.md`

### Sync Contract

**Canonical documentation:** `docs/sync-contract.md` (f4-os is source of truth)

**Current version:** v1
**Endpoints:**
- `POST /api/deals/sync` - Receive deals from f4-os
- `POST /api/investors/sync` - (v2, planned)

### Required Workflow Integration

#### Before Planning (`/workflows:plan`)

If the feature involves sync:
1. Check `docs/sync-contract.md` for current contract
2. Determine if contract changes are needed
3. Create issue in f4-os if schema/contract changes required
4. Document sync impact in plan

#### Before Completing Work (`/workflows:work`)

If you modified sync-related code:
```bash
/sync-check
```

This validates:
- Schema compatibility with f4-os
- Sync contract compliance
- Data ownership rules
- Migration coordination

#### During Review (`/workflows:review`)

Sync-affecting PRs automatically flag:
- `src/db/schema.ts` changes
- `src/app/api/*/sync/route.ts` changes
- New migration files

**BREAKING changes require:**
- Paired PR in f4-os
- Deploy order documentation
- Contract version bump

### Data Ownership Rules

| Data | Owner | Direction | Conflict Resolution |
|------|-------|-----------|---------------------|
| Deal content | f4-os | → here | f4-os always wins |
| Deck slides (R2) | f4-os | → here | f4-os always wins |
| Investor base profile | f4-os | → here | f4-os wins initially |
| Investor user edits | f4-public | ← f4-os | User wins |
| Waitlist signups | f4-public | N/A | We own this |

### Adding New Synced Fields

1. f4-os creates issue with proposed change
2. We add column with DEFAULT or nullable
3. We update sync route to accept field
4. We deploy first (ready to receive)
5. f4-os deploys (starts sending)

**Our checklist:**
```
- [ ] Column in schema.ts (with default)
- [ ] Migration generated and applied
- [ ] Route handles new field
- [ ] /sync-check passes
- [ ] Deployed before f4-os
```

### Labels for Cross-Repo Issues

```
cross-repo          # Touches both repos
sync-contract       # Changes sync API
blocked-by-f4-os    # Waiting on f4-os work
needs-f4-os-issue   # Requires paired issue
```

---

## Key Principles

1. **Security First** - Never expose internal f4-os data (emails, call insights, internal notes)
2. **User Sovereignty** - Users own their profile data; they can correct/update it
3. **Extensibility** - Design for bidirectional sync and user accounts from day one
4. **Isolation** - Separate database, separate deployment, clear sync boundaries
5. **Consistency** - Mirror f4-os patterns where applicable
6. **Compound** - Document every solved problem for future reference
7. **Trust Layers** - Different trust levels for different user types (verified VC vs. new signup)
8. **Sync Compliance** - Run `/sync-check` before any PR that touches sync-related code
