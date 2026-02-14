'use client';

import { useState, useEffect } from 'react';
import { estimateLPReturns, formatCurrency, formatPercent, formatCompactNumber } from '@/lib/utils';

/**
 * LPCalculator Component
 * Interactive calculator for estimating LP returns on a specific market
 */
export default function LPCalculator({ market }) {
  const [lpAmount, setLpAmount] = useState(1000);
  const [returns, setReturns] = useState(null);
  
  // Recalculate returns when market or LP amount changes
  useEffect(() => {
    if (market && lpAmount > 0) {
      const calculated = estimateLPReturns(market, lpAmount);
      setReturns(calculated);
    } else {
      setReturns(null);
    }
  }, [market, lpAmount]);
  
  if (!market) {
    return (
      <div className="bg-[var(--terminal-surface)] border border-[var(--terminal-border)] rounded-lg p-8 text-center">
        <p className="text-[var(--terminal-text-dim)] font-mono">
          Select a market to calculate LP returns
        </p>
      </div>
    );
  }
  
  // Quick amount presets
  const presets = [500, 1000, 5000, 10000, 25000];
  
  return (
    <div className="bg-[var(--terminal-surface)] border border-[var(--terminal-border)] rounded-lg overflow-hidden">
      {/* Header */}
      <div className="bg-[var(--terminal-elevated)] border-b border-[var(--terminal-border)] p-4">
        <h3 className="text-lg font-semibold text-[var(--terminal-accent)] font-mono uppercase tracking-wider flex items-center gap-2">
          <span className="live-indicator">●</span> LP Return Calculator
        </h3>
      </div>
      
      <div className="p-6 space-y-6">
        {/* Market Info */}
        <div className="space-y-2">
          <p className="text-sm text-[var(--terminal-text-dim)] font-mono uppercase tracking-wide">
            Market
          </p>
          <p className="text-[var(--terminal-text)] font-medium">
            {market.question}
          </p>
          <div className="flex items-center gap-4 text-sm font-mono">
            <span className="text-[var(--terminal-text-dim)]">
              Liquidity: <span className="text-[var(--terminal-accent)]">{formatCompactNumber(market.liquidityNum)}</span>
            </span>
            <span className="text-[var(--terminal-text-dim)]">
              24h Vol: <span className="text-[var(--terminal-accent)]">{formatCompactNumber(market.volume24hr)}</span>
            </span>
          </div>
        </div>
        
        {/* LP Amount Input */}
        <div className="space-y-3">
          <label className="block text-sm font-medium text-[var(--terminal-text-dim)] uppercase tracking-wide font-mono">
            LP Amount (USDC)
          </label>
          <input
            type="number"
            value={lpAmount}
            onChange={(e) => setLpAmount(Math.max(0, parseInt(e.target.value) || 0))}
            min="0"
            step="100"
            className="w-full text-2xl font-bold text-[var(--terminal-accent)]"
            placeholder="Enter amount..."
          />
          
          {/* Quick Presets */}
          <div className="flex gap-2 flex-wrap">
            {presets.map(amount => (
              <button
                key={amount}
                onClick={() => setLpAmount(amount)}
                className={`
                  px-3 py-1 rounded text-sm font-mono transition-all
                  ${lpAmount === amount 
                    ? 'bg-[var(--terminal-accent)] text-[var(--terminal-bg)]' 
                    : 'bg-[var(--terminal-bg)] border border-[var(--terminal-border)] text-[var(--terminal-text-dim)] hover:border-[var(--terminal-accent)]'
                  }
                `}
              >
                ${amount.toLocaleString()}
              </button>
            ))}
          </div>
        </div>
        
        {/* Returns Display */}
        {returns && lpAmount > 0 && (
          <div className="space-y-4 pt-4 border-t border-[var(--terminal-border)]">
            <h4 className="text-sm font-semibold text-[var(--terminal-text-dim)] font-mono uppercase tracking-wider">
              Estimated Returns
            </h4>
            
            <div className="grid grid-cols-2 gap-4">
              {/* Daily Return */}
              <div className="bg-[var(--terminal-bg)] border border-[var(--terminal-border)] rounded-lg p-4">
                <p className="text-xs text-[var(--terminal-text-dim)] font-mono uppercase tracking-wide mb-2">
                  Daily Return
                </p>
                <p className="text-2xl font-bold text-[var(--terminal-success)] mono">
                  {formatPercent(returns.dailyReturnPercent, 3)}
                </p>
                <p className="text-sm text-[var(--terminal-text-dim)] mono mt-1">
                  {formatCurrency(returns.estimatedDailyFees)} fees
                </p>
              </div>
              
              {/* Weekly Return */}
              <div className="bg-[var(--terminal-bg)] border border-[var(--terminal-border)] rounded-lg p-4">
                <p className="text-xs text-[var(--terminal-text-dim)] font-mono uppercase tracking-wide mb-2">
                  Weekly Return
                </p>
                <p className="text-2xl font-bold text-[var(--terminal-success)] mono">
                  {formatPercent(returns.weeklyReturnPercent, 3)}
                </p>
                <p className="text-sm text-[var(--terminal-text-dim)] mono mt-1">
                  {formatCurrency(returns.estimatedWeeklyFees)} fees
                </p>
              </div>
              
              {/* Annualized Return */}
              <div className="bg-[var(--terminal-bg)] border border-[var(--terminal-accent)]/20 rounded-lg p-4">
                <p className="text-xs text-[var(--terminal-text-dim)] font-mono uppercase tracking-wide mb-2">
                  Annualized APR
                </p>
                <p className="text-2xl font-bold text-[var(--terminal-accent)] mono">
                  {formatPercent(returns.annualizedReturn)}
                </p>
                <p className="text-xs text-[var(--terminal-text-dim)] mt-1 font-mono">
                  If sustained for 52 weeks
                </p>
              </div>
              
              {/* Expected Total Return */}
              <div className="bg-[var(--terminal-bg)] border border-[var(--terminal-accent)]/20 rounded-lg p-4">
                <p className="text-xs text-[var(--terminal-text-dim)] font-mono uppercase tracking-wide mb-2">
                  Until Resolution
                </p>
                <p className="text-2xl font-bold text-[var(--terminal-accent)] mono">
                  {formatPercent(returns.expectedTotalReturn, 3)}
                </p>
                <p className="text-xs text-[var(--terminal-text-dim)] mt-1 font-mono">
                  {returns.daysUntilEnd.toFixed(1)} days remaining
                </p>
              </div>
            </div>
            
            {/* Additional Info */}
            <div className="bg-[var(--terminal-elevated)] border border-[var(--terminal-border)] rounded-lg p-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-[var(--terminal-text-dim)] font-mono">Your Pool Share:</span>
                <span className="text-[var(--terminal-text)] mono font-semibold">{returns.poolShare.toFixed(3)}%</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-[var(--terminal-text-dim)] font-mono">Total Pool Size:</span>
                <span className="text-[var(--terminal-text)] mono">{formatCompactNumber(market.liquidityNum + lpAmount)}</span>
              </div>
            </div>
            
            {/* Disclaimer */}
            <div className="bg-yellow-500/5 border border-yellow-500/20 rounded-lg p-3">
              <p className="text-xs text-yellow-400/80 font-mono">
                ⚠️ Estimates based on current volume. Actual returns may vary. Does not account for impermanent loss or market movement.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
