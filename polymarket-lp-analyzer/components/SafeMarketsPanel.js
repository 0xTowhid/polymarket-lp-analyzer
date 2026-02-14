'use client';

import { formatCompactNumber, formatPercent, formatTimeUntil, truncate } from '@/lib/utils';

/**
 * SafeMarketsPanel Component
 * Displays curated list of "safe" LP opportunities based on predefined criteria
 */
export default function SafeMarketsPanel({ markets, onSelectMarket }) {
  if (!markets || markets.length === 0) {
    return (
      <div className="bg-[var(--terminal-surface)] border border-[var(--terminal-border)] rounded-lg p-8 text-center">
        <p className="text-[var(--terminal-text-dim)] font-mono">
          No safe markets found. Try adjusting your filters or check back later.
        </p>
      </div>
    );
  }
  
  return (
    <div className="bg-[var(--terminal-surface)] border border-[var(--terminal-border)] rounded-lg overflow-hidden">
      {/* Header */}
      <div className="bg-[var(--terminal-elevated)] border-b border-[var(--terminal-border)] p-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-[var(--terminal-success)] font-mono uppercase tracking-wider flex items-center gap-2">
            <span>✓</span> Safe LP Opportunities
          </h3>
          <span className="text-sm text-[var(--terminal-text-dim)] font-mono">
            {markets.length} markets
          </span>
        </div>
        <p className="text-xs text-[var(--terminal-text-dim)] mt-2 font-mono">
          High liquidity • Good volume • Low risk • Time remaining &gt; 3 days
        </p>
      </div>
      
      {/* Markets Grid */}
      <div className="p-4 grid gap-4">
        {markets.map((market, index) => (
          <div
            key={market.id}
            className="bg-[var(--terminal-bg)] border border-[var(--terminal-border)] rounded-lg p-4 hover:border-[var(--terminal-success)]/50 transition-all cursor-pointer card-hover"
            onClick={() => onSelectMarket(market)}
          >
            <div className="flex items-start justify-between gap-4 mb-3">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-mono text-[var(--terminal-success)] font-semibold">
                    #{index + 1}
                  </span>
                  {market.category && (
                    <span className="badge badge-info text-xs">
                      {market.category}
                    </span>
                  )}
                </div>
                <h4 className="text-sm font-medium text-[var(--terminal-text)] mb-2">
                  {truncate(market.question, 100)}
                </h4>
              </div>
              
              <div className="text-right">
                <span className="badge badge-success">
                  {market.riskLevel || 'LOW'}
                </span>
              </div>
            </div>
            
            {/* Metrics Grid */}
            <div className="grid grid-cols-3 gap-3 text-xs">
              <div>
                <p className="text-[var(--terminal-text-dim)] font-mono uppercase tracking-wide mb-1">
                  Liquidity
                </p>
                <p className="text-[var(--terminal-text)] mono font-semibold">
                  {formatCompactNumber(market.liquidityNum)}
                </p>
              </div>
              
              <div>
                <p className="text-[var(--terminal-text-dim)] font-mono uppercase tracking-wide mb-1">
                  24h Volume
                </p>
                <p className="text-[var(--terminal-text)] mono font-semibold">
                  {formatCompactNumber(market.volume24hr)}
                </p>
              </div>
              
              <div>
                <p className="text-[var(--terminal-text-dim)] font-mono uppercase tracking-wide mb-1">
                  LP Score
                </p>
                <p className="text-[var(--terminal-success)] mono font-bold">
                  {market.lpScore?.toFixed(1) || '0.0'}
                </p>
              </div>
            </div>
            
            {/* Footer */}
            <div className="flex items-center justify-between mt-3 pt-3 border-t border-[var(--terminal-border)]">
              <span className="text-xs text-[var(--terminal-text-dim)] mono">
                Ends in {formatTimeUntil(market.endDate)}
              </span>
              
              {market.lpReturns && (
                <div className="text-xs">
                  <span className="text-[var(--terminal-text-dim)] mono">Est. Weekly: </span>
                  <span className="text-[var(--terminal-success)] mono font-semibold">
                    {formatPercent(market.lpReturns.weeklyReturnPercent, 2)}
                  </span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
      
      {/* Footer Note */}
      <div className="bg-green-500/5 border-t border-green-500/20 p-4">
        <p className="text-xs text-green-400/80 font-mono">
          ✓ These markets meet safety criteria: liquidity &gt; $20K, daily volume &gt; $1K, 
          volume/liquidity ratio &gt; 2%, time remaining &gt; 3 days
        </p>
      </div>
    </div>
  );
}
