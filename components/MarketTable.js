'use client';

import { useState } from 'react';
import { 
  formatCurrency, 
  formatCompactNumber, 
  formatPercent, 
  formatTimeUntil,
  getRiskColor,
  getCategoryBadgeClass,
  truncate
} from '@/lib/utils';

/**
 * MarketTable Component
 * Displays markets in a sortable table with key metrics
 */
export default function MarketTable({ markets, onSelectMarket, selectedMarket }) {
  const [sortConfig, setSortConfig] = useState({ key: 'lpScore', direction: 'desc' });
  
  // Sort markets based on current sort configuration
  const sortedMarkets = [...markets].sort((a, b) => {
    const aValue = a[sortConfig.key] || 0;
    const bValue = b[sortConfig.key] || 0;
    
    if (sortConfig.direction === 'asc') {
      return aValue > bValue ? 1 : -1;
    } else {
      return aValue < bValue ? 1 : -1;
    }
  });
  
  const handleSort = (key) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'desc' ? 'asc' : 'desc'
    }));
  };
  
  const SortIcon = ({ columnKey }) => {
    if (sortConfig.key !== columnKey) {
      return <span className="text-[var(--terminal-text-dim)] opacity-30">⇅</span>;
    }
    return (
      <span className="text-[var(--terminal-accent)]">
        {sortConfig.direction === 'asc' ? '↑' : '↓'}
      </span>
    );
  };
  
  if (!markets || markets.length === 0) {
    return (
      <div className="bg-[var(--terminal-surface)] border border-[var(--terminal-border)] rounded-lg p-12 text-center">
        <p className="text-[var(--terminal-text-dim)] font-mono">No markets found. Try adjusting your filters.</p>
      </div>
    );
  }
  
  return (
    <div className="bg-[var(--terminal-surface)] border border-[var(--terminal-border)] rounded-lg overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr>
              <th 
                className="cursor-pointer hover:bg-[var(--terminal-elevated)] transition-colors"
                onClick={() => handleSort('question')}
              >
                <div className="flex items-center gap-2">
                  Market <SortIcon columnKey="question" />
                </div>
              </th>
              <th>Category</th>
              <th 
                className="cursor-pointer hover:bg-[var(--terminal-elevated)] transition-colors"
                onClick={() => handleSort('liquidityNum')}
              >
                <div className="flex items-center gap-2">
                  Liquidity <SortIcon columnKey="liquidityNum" />
                </div>
              </th>
              <th 
                className="cursor-pointer hover:bg-[var(--terminal-elevated)] transition-colors"
                onClick={() => handleSort('volume24hr')}
              >
                <div className="flex items-center gap-2">
                  24h Volume <SortIcon columnKey="volume24hr" />
                </div>
              </th>
              <th 
                className="cursor-pointer hover:bg-[var(--terminal-elevated)] transition-colors"
                onClick={() => handleSort('lpScore')}
              >
                <div className="flex items-center gap-2">
                  LP Score <SortIcon columnKey="lpScore" />
                </div>
              </th>
              <th>Risk</th>
              <th 
                className="cursor-pointer hover:bg-[var(--terminal-elevated)] transition-colors"
                onClick={() => handleSort('endDate')}
              >
                <div className="flex items-center gap-2">
                  Ends In <SortIcon columnKey="endDate" />
                </div>
              </th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {sortedMarkets.map((market) => {
              const isSelected = selectedMarket?.id === market.id;
              
              return (
                <tr 
                  key={market.id}
                  className={`
                    cursor-pointer transition-all
                    ${isSelected ? 'bg-[var(--terminal-accent)]/5 border-l-2 border-l-[var(--terminal-accent)]' : ''}
                  `}
                  onClick={() => onSelectMarket(market)}
                >
                  <td className="max-w-md">
                    <div className="font-medium text-[var(--terminal-text)]">
                      {truncate(market.question, 60)}
                    </div>
                  </td>
                  <td>
                    <span className={`badge ${getCategoryBadgeClass(market.category)}`}>
                      {market.category || 'Other'}
                    </span>
                  </td>
                  <td className="mono text-[var(--terminal-text)]">
                    {formatCompactNumber(market.liquidityNum)}
                  </td>
                  <td className="mono text-[var(--terminal-text)]">
                    {formatCompactNumber(market.volume24hr)}
                  </td>
                  <td>
                    <div className="flex items-center gap-2">
                      <span className="mono font-semibold text-[var(--terminal-accent)]">
                        {market.lpScore?.toFixed(1) || '0.0'}
                      </span>
                      <div 
                        className="h-2 w-16 bg-[var(--terminal-bg)] rounded-full overflow-hidden"
                        title={`LP Score: ${market.lpScore}`}
                      >
                        <div 
                          className="h-full bg-[var(--terminal-accent)] transition-all"
                          style={{ width: `${Math.min(100, market.lpScore || 0)}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td>
                    {market.riskLevel ? (
                      <span className={`badge badge-${market.riskLevel === 'LOW' ? 'success' : market.riskLevel === 'MEDIUM' ? 'warning' : 'danger'}`}>
                        {market.riskLevel}
                      </span>
                    ) : (
                      <span className="text-[var(--terminal-text-dim)] text-xs font-mono">N/A</span>
                    )}
                  </td>
                  <td className="mono text-[var(--terminal-text-dim)]">
                    {formatTimeUntil(market.endDate)}
                  </td>
                  <td>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectMarket(market);
                      }}
                      className="text-[var(--terminal-accent)] hover:text-[var(--terminal-success)] transition-colors text-sm font-mono"
                    >
                      Analyze →
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
