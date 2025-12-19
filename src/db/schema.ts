import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

// Public deal pages - curated data synced from f4-os
export const publicDeals = sqliteTable("public_deals", {
  id: integer("id").primaryKey({ autoIncrement: true }),

  // URL slug (e.g., "patina-x7k9")
  slug: text("slug").notNull().unique(),

  // Company info
  companyName: text("company_name").notNull(),
  companyDomain: text("company_domain"),
  companyLogo: text("company_logo"), // URL to logo

  // One-liner / tagline
  oneLiner: text("one_liner"),

  // Structured content (JSON blobs)
  productInsights: text("product_insights"), // JSON: { summary, keyFeatures, marketPosition }
  tractionInsights: text("traction_insights"), // JSON: { metrics, milestones, growth }
  investmentDna: text("investment_dna"), // JSON: { tags, thesis, signals }
  teamInfo: text("team_info"), // JSON: { founders, keyHires }

  // Deck info
  deckSlideCount: integer("deck_slide_count"),
  deckR2Prefix: text("deck_r2_prefix"), // R2 path prefix for slides (e.g., "patina-x7k9/slides/")
  deckPdfUrl: text("deck_pdf_url"), // Direct R2 URL to original PDF

  // Visibility controls
  isPublished: integer("is_published", { mode: "boolean" }).default(false),

  // Tracking
  viewCount: integer("view_count").default(0),

  // Timestamps
  createdAt: text("created_at").default("CURRENT_TIMESTAMP"),
  updatedAt: text("updated_at").default("CURRENT_TIMESTAMP"),
  publishedAt: text("published_at"),

  // Source reference (for sync)
  sourceCompanyId: integer("source_company_id"), // f4-os company ID
});

// Waitlist signups
export const waitlistSignups = sqliteTable("waitlist_signups", {
  id: integer("id").primaryKey({ autoIncrement: true }),

  // Contact info
  email: text("email").notNull(),
  name: text("name"),
  company: text("company"),
  role: text("role"),

  // Context
  dealSlug: text("deal_slug"), // Which deal page they signed up from
  source: text("source"), // "deal_page" | "homepage" | etc.

  // Timestamps
  createdAt: text("created_at").default("CURRENT_TIMESTAMP"),
});

// Types
export type PublicDeal = typeof publicDeals.$inferSelect;
export type NewPublicDeal = typeof publicDeals.$inferInsert;
export type WaitlistSignup = typeof waitlistSignups.$inferSelect;
export type NewWaitlistSignup = typeof waitlistSignups.$inferInsert;
