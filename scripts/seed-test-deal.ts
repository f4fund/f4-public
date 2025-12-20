/**
 * Seed a test deal for development
 * Run with: npx tsx scripts/seed-test-deal.ts
 */

import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { publicDeals } from "../src/db/schema";

const sqlite = new Database("f4-public.db");
const db = drizzle(sqlite);

const testDeal = {
  slug: "acme-ai-x7k9",
  companyName: "Acme AI",
  companyDomain: "acme.ai",
  oneLiner: "AI-powered document processing for enterprise workflows",
  productInsights: JSON.stringify({
    summary: "Acme AI automates document processing using advanced LLMs, reducing manual data entry by 90%.",
    problem: "Enterprises spend $2.4T annually on manual document processing, with 80% of business data locked in unstructured formats.",
    solution: "End-to-end document intelligence platform that extracts, validates, and routes information from any document type.",
    technologies: ["GPT-4", "LangChain", "Vector DB", "OCR", "Python"],
    differentiation: [
      "99.2% accuracy on complex legal documents",
      "SOC 2 Type II certified",
      "50% faster than competitors on benchmarks",
    ],
  }),
  tractionInsights: JSON.stringify({
    metrics: {
      arr: 1200000,
      customers: 45,
      growth: "3x YoY",
    },
    highlights: [
      "Signed 3 Fortune 500 customers in Q4",
      "Net revenue retention of 140%",
      "Processing 10M+ documents monthly",
    ],
  }),
  investmentDna: JSON.stringify({
    sectors: ["Enterprise SaaS", "AI/ML", "Document Intelligence"],
    thesis: "AI-native approach to a massive existing market. Strong technical team from Google and OpenAI.",
    signals: [
      "Category-defining product with defensible IP",
      "Enterprise buyers willing to pay premium",
      "Clear path to $100M ARR",
    ],
  }),
  deckSlideCount: 0, // No slides yet
  isPublished: true,
  viewCount: 0,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  publishedAt: new Date().toISOString(),
};

async function seed() {
  console.log("Seeding test deal...");

  // Delete existing test deal if present
  sqlite.exec(`DELETE FROM public_deals WHERE slug = '${testDeal.slug}'`);

  // Insert test deal
  await db.insert(publicDeals).values(testDeal);

  console.log(`✓ Created test deal: /${testDeal.slug}`);
  console.log(`  Visit http://localhost:3000/${testDeal.slug} to see it`);
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  });
