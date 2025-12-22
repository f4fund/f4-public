# Sync Contract: f4-os ↔ f4-public

> **Consumer copy.** The source of truth is in f4-os. If discrepancies exist, f4-os wins.
>
> Last synced from f4-os: 2024-12

## Contract Version

| Version | Status | Date | Notes |
|---------|--------|------|-------|
| v1 | **Active** | 2024-12 | Initial deal sync |
| v2 | Planned | TBD | Investor profiles, bidirectional |

---

## Inbound Sync (f4-os → f4-public)

### POST `/api/deals/sync`

Receives deals from f4-os.

**Expected Request:**
```typescript
Authorization: Bearer ${SYNC_SECRET}

{
  "version": 1,
  "deals": [
    {
      "slug": "company-x7k9",           // Required
      "companyName": "Company Name",     // Required
      "tagline": "Short description",    // Optional
      "productInsights": { ... },        // Optional
      "tractionInsights": { ... },       // Optional
      "investmentDna": { ... },          // Optional
      "teamInfo": { ... },               // Optional
      "fundingRound": "Seed",            // Optional
      "targetRaise": 2000000,            // Optional
      "deckSlideCount": 15,              // Optional
      "deckR2Prefix": "decks/company/",  // Optional
      "isPublished": true                // Required
    }
  ]
}
```

**Our Response:**
```typescript
{ "success": true, "synced": N, "created": X, "updated": Y }
```

**Schema Mapping:**

| Payload Field | DB Column | Notes |
|---------------|-----------|-------|
| slug | slug | Primary key for upsert |
| companyName | company_name | |
| tagline | tagline | |
| productInsights | product_insights | JSON |
| tractionInsights | traction_insights | JSON |
| investmentDna | investment_dna | JSON |
| teamInfo | team_info | JSON |
| fundingRound | funding_round | |
| targetRaise | target_raise | Integer cents |
| deckSlideCount | deck_slide_count | |
| deckR2Prefix | deck_r2_prefix | |
| isPublished | is_published | Boolean |

### POST `/api/investors/sync` (v2 - Planned)

Will receive investor profiles from f4-os.

---

## Outbound Sync (f4-public → f4-os) - Planned

### POST corrections to f4-os

When users correct their profile data:

```typescript
POST https://f4-os.example.com/api/corrections/receive
Authorization: Bearer ${SYNC_SECRET}

{
  "version": 2,
  "corrections": [
    {
      "entityType": "investor",
      "entityId": "inv_abc123",
      "field": "checkSizeMax",
      "oldValue": 500000,
      "newValue": 750000,
      "correctedBy": "user_xyz",
      "correctedAt": "2024-12-15T10:30:00Z"
    }
  ]
}
```

---

## Data Ownership (from f4-public perspective)

| Data | We Can... | We Cannot... |
|------|-----------|--------------|
| Deals | Display, track views | Modify content |
| Investor profiles (base) | Display | Modify without user action |
| Investor profiles (user edits) | Accept edits, send to f4-os | Ignore user corrections |
| Waitlist signups | Create, manage | N/A (we own this) |
| User accounts | Create, manage | N/A (we own this) |

---

## What We Must Preserve

When f4-os syncs data to us:

1. **Never lose user corrections** - If a user edited a field, don't overwrite
2. **Track provenance** - Know whether data came from f4-os or user
3. **Respect visibility** - `isPublished: false` means hide, not delete

---

## Adding New Synced Fields

When f4-os wants to sync a new field:

1. **f4-os creates issue** linking to f4-public
2. **We add column** with DEFAULT or nullable
3. **We update route** to accept new field
4. **We deploy first** so we're ready
5. **f4-os deploys** and starts sending data

### Our Checklist

- [ ] Column added to `src/db/schema.ts`
- [ ] Migration generated: `npx drizzle-kit generate`
- [ ] Migration applied: `npx drizzle-kit migrate`
- [ ] Route updated to handle field
- [ ] `/sync-check` passes
- [ ] Deployed before f4-os changes go live

---

## Authentication

Validate all sync requests:

```typescript
const authHeader = request.headers.get('Authorization');
const token = authHeader?.replace('Bearer ', '');

if (token !== process.env.SYNC_SECRET) {
  return NextResponse.json(
    { error: 'Unauthorized', code: 'AUTH_FAILED' },
    { status: 401 }
  );
}
```

`SYNC_SECRET` is in system keychain.

---

## Error Responses

We return these errors:

| Code | HTTP | When |
|------|------|------|
| `AUTH_FAILED` | 401 | Invalid/missing token |
| `INVALID_VERSION` | 400 | Unsupported contract version |
| `VALIDATION_ERROR` | 400 | Payload doesn't match schema |
| `PARTIAL_FAILURE` | 207 | Some items failed |

---

## Sync Contract Updates

When f4-os updates the sync contract:

1. They update `docs/sync-contract.md` in f4-os
2. They create an issue in f4-public
3. We update this file to match
4. We implement required changes
5. We deploy first (for new fields) or coordinate (for removals)

**If this file differs from f4-os's version, f4-os is correct.**
