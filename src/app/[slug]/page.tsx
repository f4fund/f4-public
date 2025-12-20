import { notFound } from "next/navigation";
import { db } from "@/db";
import { publicDeals } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getDeckSlideUrls } from "@/lib/r2";
import { DeckViewer } from "@/components/DeckViewer";
import { InsightPanels } from "@/components/InsightPanels";
import { WaitlistForm } from "@/components/WaitlistForm";

interface DealPageProps {
  params: Promise<{ slug: string }>;
}

async function getDeal(slug: string) {
  const deal = await db.query.publicDeals.findFirst({
    where: eq(publicDeals.slug, slug),
  });

  if (!deal || !deal.isPublished) {
    return null;
  }

  // Increment view count (fire and forget)
  db.update(publicDeals)
    .set({ viewCount: (deal.viewCount || 0) + 1 })
    .where(eq(publicDeals.id, deal.id))
    .run();

  return deal;
}

export default async function DealPage({ params }: DealPageProps) {
  const { slug } = await params;
  const deal = await getDeal(slug);

  if (!deal) {
    notFound();
  }

  // Get signed URLs for deck slides if available
  let slideUrls: string[] = [];
  if (deal.deckR2Prefix && deal.deckSlideCount) {
    try {
      slideUrls = await getDeckSlideUrls(deal.deckR2Prefix, deal.deckSlideCount);
    } catch (error) {
      console.error("Failed to get slide URLs:", error);
    }
  }

  // Parse JSON fields
  const productInsights = deal.productInsights
    ? JSON.parse(deal.productInsights)
    : null;
  const tractionInsights = deal.tractionInsights
    ? JSON.parse(deal.tractionInsights)
    : null;
  const investmentDna = deal.investmentDna
    ? JSON.parse(deal.investmentDna)
    : null;

  return (
    <main className="min-h-screen">
      {/* Header */}
      <header className="border-b border-[var(--border)] bg-[#0d0d0d]">
        <div className="max-w-6xl mx-auto px-6 py-8">
          <div className="flex items-start gap-4">
            {deal.companyLogo && (
              <img
                src={deal.companyLogo}
                alt={deal.companyName}
                className="w-12 h-12 rounded-lg object-cover"
              />
            )}
            <div>
              <h1 className="text-2xl font-bold text-[var(--foreground)]">
                {deal.companyName}
              </h1>
              {deal.oneLiner && (
                <p className="text-[var(--muted)] mt-1 max-w-2xl">
                  {deal.oneLiner}
                </p>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="max-w-6xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Deck Viewer */}
            {slideUrls.length > 0 ? (
              <DeckViewer
                slides={slideUrls}
                companyName={deal.companyName}
                pdfUrl={deal.deckPdfUrl || undefined}
              />
            ) : deal.deckSlideCount ? (
              <div className="bg-[#111] border border-[var(--border)] rounded-xl p-8 text-center">
                <p className="text-[var(--muted)]">
                  Deck with {deal.deckSlideCount} slides - loading...
                </p>
              </div>
            ) : null}

            {/* Insight Panels */}
            <InsightPanels
              product={productInsights}
              traction={tractionInsights}
              investmentDna={investmentDna}
            />
          </div>

          {/* Sidebar */}
          <aside className="space-y-6">
            <WaitlistForm dealSlug={slug} source="deal_page" />

            {/* Company info card */}
            {deal.companyDomain && (
              <div className="bg-[#111] border border-[var(--border)] rounded-xl p-5">
                <h3 className="text-sm font-semibold text-[var(--foreground)] mb-3">
                  Company
                </h3>
                <a
                  href={`https://${deal.companyDomain}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-[var(--accent)] hover:underline"
                >
                  {deal.companyDomain}
                </a>
              </div>
            )}
          </aside>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-[var(--border)] mt-16">
        <div className="max-w-6xl mx-auto px-6 py-6 text-center">
          <p className="text-xs text-[var(--muted)]">
            Powered by F4 Fund
          </p>
        </div>
      </footer>
    </main>
  );
}
