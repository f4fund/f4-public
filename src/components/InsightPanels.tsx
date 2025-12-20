'use client';

import { Package, TrendingUp, Zap, Lightbulb, Target, Users } from 'lucide-react';

// Product insights from deck analysis
interface ProductInsights {
  summary?: string;
  problem?: string;
  solution?: string;
  technologies?: string[];
  differentiation?: string[];
}

// Traction metrics and highlights
interface TractionInsights {
  metrics?: {
    arr?: number;
    mrr?: number;
    revenue?: number;
    customers?: number;
    users?: number;
    growth?: string;
  };
  highlights?: string[];
}

// Investment thesis / DNA
interface InvestmentDNA {
  sectors?: string[];
  stage?: string;
  thesis?: string;
  signals?: string[];
}

interface InsightPanelsProps {
  product?: ProductInsights;
  traction?: TractionInsights;
  investmentDna?: InvestmentDNA;
}

export function InsightPanels({ product, traction, investmentDna }: InsightPanelsProps) {
  return (
    <div className="space-y-6">
      {/* Key Takeaways - condensed version */}
      {(investmentDna?.thesis || investmentDna?.signals?.length) && (
        <KeyTakeawaysPanel investmentDna={investmentDna} />
      )}

      {/* Product Panel */}
      {product && <ProductPanel product={product} />}

      {/* Traction Panel */}
      {traction && <TractionPanel traction={traction} />}
    </div>
  );
}

function KeyTakeawaysPanel({ investmentDna }: { investmentDna: InvestmentDNA }) {
  return (
    <section className="panel panel-gold">
      <div className="panel-header">
        <div className="panel-icon bg-amber-500/10 border-amber-500/20">
          <Zap size={14} className="text-amber-400" />
        </div>
        <h2 className="panel-title">Investment Thesis</h2>
      </div>
      <div className="panel-content">
        {investmentDna.thesis && (
          <p className="text-sm text-[var(--foreground)] leading-relaxed mb-4">
            {investmentDna.thesis}
          </p>
        )}

        {investmentDna.sectors && investmentDna.sectors.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {investmentDna.sectors.map((sector, i) => (
              <span key={i} className="tag tag-amber">{sector}</span>
            ))}
          </div>
        )}

        {investmentDna.signals && investmentDna.signals.length > 0 && (
          <ul className="space-y-2">
            {investmentDna.signals.map((signal, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-[var(--muted)]">
                <Lightbulb size={14} className="text-amber-400 mt-0.5 flex-shrink-0" />
                <span>{signal}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <style jsx>{`
        .panel {
          background: #111;
          border: 1px solid var(--border);
          border-radius: 12px;
          overflow: hidden;
        }
        .panel-gold {
          border-color: rgba(245, 158, 11, 0.2);
        }
        .panel-header {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 16px;
          border-bottom: 1px solid var(--border);
        }
        .panel-icon {
          padding: 8px;
          border-radius: 8px;
          border: 1px solid;
        }
        .panel-title {
          font-size: 14px;
          font-weight: 600;
          color: var(--foreground);
        }
        .panel-content {
          padding: 16px;
        }
        .tag {
          padding: 4px 10px;
          border-radius: 6px;
          font-size: 12px;
          border: 1px solid;
        }
        .tag-amber {
          background: rgba(245, 158, 11, 0.1);
          color: rgb(245, 158, 11);
          border-color: rgba(245, 158, 11, 0.2);
        }
      `}</style>
    </section>
  );
}

function ProductPanel({ product }: { product: ProductInsights }) {
  const hasContent = product.summary || product.problem || product.solution ||
    product.technologies?.length || product.differentiation?.length;

  if (!hasContent) return null;

  return (
    <section className="panel">
      <div className="panel-header">
        <div className="panel-icon bg-violet-500/10 border-violet-500/20">
          <Package size={14} className="text-violet-400" />
        </div>
        <h2 className="panel-title">Product</h2>
      </div>
      <div className="panel-content space-y-4">
        {product.summary && (
          <p className="text-sm text-[var(--foreground)] leading-relaxed">
            {product.summary}
          </p>
        )}

        {product.problem && (
          <div className="space-y-1">
            <h3 className="label text-red-400">Problem</h3>
            <p className="text-sm text-[var(--muted)]">{product.problem}</p>
          </div>
        )}

        {product.solution && (
          <div className="space-y-1">
            <h3 className="label text-emerald-400">Solution</h3>
            <p className="text-sm text-[var(--muted)]">{product.solution}</p>
          </div>
        )}

        {product.technologies && product.technologies.length > 0 && (
          <div className="space-y-2">
            <h3 className="label">Technology</h3>
            <div className="flex flex-wrap gap-2">
              {product.technologies.map((tech, i) => (
                <span key={i} className="tag tag-violet">{tech}</span>
              ))}
            </div>
          </div>
        )}

        {product.differentiation && product.differentiation.length > 0 && (
          <div className="space-y-2">
            <h3 className="label">Differentiation</h3>
            <ul className="space-y-1">
              {product.differentiation.map((diff, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-[var(--muted)]">
                  <Target size={12} className="text-violet-400 mt-1 flex-shrink-0" />
                  <span>{diff}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <style jsx>{`
        .panel {
          background: #111;
          border: 1px solid var(--border);
          border-radius: 12px;
          overflow: hidden;
        }
        .panel-header {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 16px;
          border-bottom: 1px solid var(--border);
        }
        .panel-icon {
          padding: 8px;
          border-radius: 8px;
          border: 1px solid;
        }
        .panel-title {
          font-size: 14px;
          font-weight: 600;
          color: var(--foreground);
        }
        .panel-content {
          padding: 16px;
        }
        .label {
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.1em;
        }
        .tag {
          padding: 4px 10px;
          border-radius: 6px;
          font-size: 12px;
          border: 1px solid;
        }
        .tag-violet {
          background: rgba(139, 92, 246, 0.1);
          color: rgb(139, 92, 246);
          border-color: rgba(139, 92, 246, 0.2);
        }
      `}</style>
    </section>
  );
}

function TractionPanel({ traction }: { traction: TractionInsights }) {
  const { metrics, highlights } = traction;
  const hasContent = (metrics && Object.keys(metrics).length > 0) || highlights?.length;

  if (!hasContent) return null;

  return (
    <section className="panel">
      <div className="panel-header">
        <div className="panel-icon bg-cyan-500/10 border-cyan-500/20">
          <TrendingUp size={14} className="text-cyan-400" />
        </div>
        <h2 className="panel-title">Traction</h2>
      </div>
      <div className="panel-content">
        {metrics && Object.keys(metrics).length > 0 && (
          <div className="metrics-grid">
            {metrics.arr !== undefined && (
              <MetricCard label="ARR" value={formatCurrency(metrics.arr)} />
            )}
            {metrics.mrr !== undefined && (
              <MetricCard label="MRR" value={formatCurrency(metrics.mrr)} />
            )}
            {metrics.revenue !== undefined && (
              <MetricCard label="Revenue" value={formatCurrency(metrics.revenue)} />
            )}
            {metrics.customers !== undefined && (
              <MetricCard label="Customers" value={formatNumber(metrics.customers)} />
            )}
            {metrics.users !== undefined && (
              <MetricCard label="Users" value={formatNumber(metrics.users)} />
            )}
            {metrics.growth && (
              <MetricCard label="Growth" value={metrics.growth} />
            )}
          </div>
        )}

        {highlights && highlights.length > 0 && (
          <div className="mt-4 space-y-2">
            <h3 className="label">Highlights</h3>
            <ul className="space-y-2">
              {highlights.map((highlight, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-[var(--muted)]">
                  <span className="text-cyan-400">+</span>
                  <span>{highlight}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <style jsx>{`
        .panel {
          background: #111;
          border: 1px solid var(--border);
          border-radius: 12px;
          overflow: hidden;
        }
        .panel-header {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 16px;
          border-bottom: 1px solid var(--border);
        }
        .panel-icon {
          padding: 8px;
          border-radius: 8px;
          border: 1px solid;
        }
        .panel-title {
          font-size: 14px;
          font-weight: 600;
          color: var(--foreground);
        }
        .panel-content {
          padding: 16px;
        }
        .metrics-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 12px;
        }
        @media (min-width: 768px) {
          .metrics-grid {
            grid-template-columns: repeat(3, 1fr);
          }
        }
        .label {
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          color: var(--muted);
        }
      `}</style>
    </section>
  );
}

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="metric-card">
      <span className="metric-label">{label}</span>
      <span className="metric-value">{value}</span>
      <style jsx>{`
        .metric-card {
          padding: 12px;
          background: rgba(0, 0, 0, 0.3);
          border: 1px solid var(--border);
          border-radius: 8px;
        }
        .metric-label {
          display: block;
          font-size: 10px;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          color: var(--muted);
          margin-bottom: 4px;
        }
        .metric-value {
          font-size: 18px;
          font-weight: 700;
          color: var(--foreground);
          font-variant-numeric: tabular-nums;
        }
      `}</style>
    </div>
  );
}

function formatCurrency(value: number): string {
  if (value >= 1000000) return `$${(value / 1000000).toFixed(1)}M`;
  if (value >= 1000) return `$${(value / 1000).toFixed(0)}K`;
  return `$${value}`;
}

function formatNumber(value: number): string {
  if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
  if (value >= 1000) return `${(value / 1000).toFixed(0)}K`;
  return String(value);
}
