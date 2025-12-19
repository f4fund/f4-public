import { notFound } from "next/navigation";
import { db } from "@/db";
import { publicDeals } from "@/db/schema";
import { eq } from "drizzle-orm";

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

  // Increment view count
  await db
    .update(publicDeals)
    .set({ viewCount: (deal.viewCount || 0) + 1 })
    .where(eq(publicDeals.id, deal.id));

  return deal;
}

export default async function DealPage({ params }: DealPageProps) {
  const { slug } = await params;
  const deal = await getDeal(slug);

  if (!deal) {
    notFound();
  }

  return (
    <main className="min-h-screen p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <header className="mb-8">
          <h1 className="text-3xl font-bold">{deal.companyName}</h1>
          {deal.oneLiner && (
            <p className="text-lg text-[var(--muted)] mt-2">{deal.oneLiner}</p>
          )}
        </header>

        {/* Content placeholder - will be expanded with panels */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* Deck viewer will go here */}
            <section className="bg-[var(--border)] rounded-lg p-6">
              <h2 className="text-xl font-semibold mb-4">Pitch Deck</h2>
              <p className="text-[var(--muted)]">
                {deal.deckSlideCount
                  ? `${deal.deckSlideCount} slides`
                  : "No deck available"}
              </p>
            </section>

            {/* Product insights */}
            {deal.productInsights && (
              <section className="bg-[var(--border)] rounded-lg p-6">
                <h2 className="text-xl font-semibold mb-4">Product</h2>
                <p className="text-[var(--muted)]">Product insights here</p>
              </section>
            )}
          </div>

          {/* Sidebar */}
          <aside className="space-y-6">
            {/* Waitlist signup will go here */}
            <section className="bg-[var(--border)] rounded-lg p-6">
              <h2 className="text-xl font-semibold mb-4">Get Updates</h2>
              <p className="text-[var(--muted)] text-sm mb-4">
                Join our investor network for early access to deals.
              </p>
              <form className="space-y-3">
                <input
                  type="email"
                  placeholder="your@email.com"
                  className="w-full px-3 py-2 bg-[var(--background)] border border-[var(--border)] rounded-md text-sm"
                />
                <button
                  type="submit"
                  className="w-full px-3 py-2 bg-[var(--accent)] text-white rounded-md text-sm font-medium hover:opacity-90"
                >
                  Join Waitlist
                </button>
              </form>
            </section>
          </aside>
        </div>
      </div>
    </main>
  );
}
