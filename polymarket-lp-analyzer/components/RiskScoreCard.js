'use client';

import { getRiskColor, getRiskBgColor } from '@/lib/utils';

/**
 * RiskScoreCard Component
 * Displays comprehensive risk analysis for a market
 */
export default function RiskScoreCard({ market }) {
  if (!market) {
    return (
      <div className="bg-[var(--terminal-surface)] border border-[var(--terminal-border)] rounded-lg p-8 text-center">
        <p className="text-[var(--terminal-text-dim)] font-mono">
          Select a market to view risk analysis
        </p>
      </div>
    );
  }
  
  const riskScore = market.riskScore || 0;
  const riskLevel = market.riskLevel || 'UNKNOWN';
  const factors = market.riskFactors || {};
  
  // Determine color scheme based on risk level
  const getScoreColor = (score) => {
    if (score < 30) return 'text-green-400';
    if (score < 60) return 'text-yellow-400';
    return 'text-red-400';
  };
  
  const getScoreBg = (score) => {
    if (score < 30) return 'bg-green-500/10 border-green-500/30';
    if (score < 60) return 'bg-yellow-500/10 border-yellow-500/30';
    return 'bg-red-500/10 border-red-500/30';
  };
  
  return (
    <div className="bg-[var(--terminal-surface)] border border-[var(--terminal-border)] rounded-lg overflow-hidden">
      {/* Header */}
      <div className="bg-[var(--terminal-elevated)] border-b border-[var(--terminal-border)] p-4">
        <h3 className="text-lg font-semibold text-[var(--terminal-accent)] font-mono uppercase tracking-wider">
          Risk Analysis
        </h3>
      </div>
      
      <div className="p-6 space-y-6">
        {/* Risk Score Display */}
        <div className={`border rounded-lg p-6 ${getScoreBg(riskScore)}`}>
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm text-[var(--terminal-text-dim)] font-mono uppercase tracking-wide mb-1">
                Risk Score
              </p>
              <p className={`text-5xl font-bold mono ${getScoreColor(riskScore)}`}>
                {riskScore}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-[var(--terminal-text-dim)] font-mono uppercase tracking-wide mb-1">
                Risk Level
              </p>
              <span className={`badge text-lg ${riskLevel === 'LOW' ? 'badge-success' : riskLevel === 'MEDIUM' ? 'badge-warning' : 'badge-danger'}`}>
                {riskLevel}
              </span>
            </div>
          </div>
          
          {/* Risk Bar */}
          <div className="relative h-3 bg-[var(--terminal-bg)] rounded-full overflow-hidden">
            <div 
              className={`absolute left-0 top-0 h-full transition-all ${
                riskScore < 30 ? 'bg-green-500' : riskScore < 60 ? 'bg-yellow-500' : 'bg-red-500'
              }`}
              style={{ width: `${riskScore}%` }}
            />
          </div>
          <div className="flex justify-between mt-2 text-xs text-[var(--terminal-text-dim)] font-mono">
            <span>0 (Safest)</span>
            <span>100 (Riskiest)</span>
          </div>
        </div>
        
        {/* Risk Factors Breakdown */}
        <div className="space-y-4">
          <h4 className="text-sm font-semibold text-[var(--terminal-text-dim)] font-mono uppercase tracking-wider">
            Risk Factors
          </h4>
          
          <div className="grid gap-3">
            {/* Spread Risk */}
            <div className="bg-[var(--terminal-bg)] border border-[var(--terminal-border)] rounded-lg p-4">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-[var(--terminal-text-dim)] font-mono">Spread Risk</span>
                <span className={`font-bold mono ${getScoreColor(factors.spreadRisk || 0)}`}>
                  {factors.spreadRisk || 0} pts
                </span>
              </div>
              <div className="h-2 bg-[var(--terminal-surface)] rounded-full overflow-hidden">
                <div 
                  className={`h-full ${
                    (factors.spreadRisk || 0) < 15 ? 'bg-green-500' : 
                    (factors.spreadRisk || 0) < 25 ? 'bg-yellow-500' : 'bg-red-500'
                  }`}
                  style={{ width: `${Math.min(100, (factors.spreadRisk || 0) * 2.5)}%` }}
                />
              </div>
              {factors.spread !== 'N/A' && (
                <p className="text-xs text-[var(--terminal-text-dim)] mt-2 mono">
                  Current spread: {factors.spread}
                </p>
              )}
            </div>
            
            {/* Depth Risk */}
            <div className="bg-[var(--terminal-bg)] border border-[var(--terminal-border)] rounded-lg p-4">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-[var(--terminal-text-dim)] font-mono">Liquidity Depth Risk</span>
                <span className={`font-bold mono ${getScoreColor(factors.depthRisk || 0)}`}>
                  {factors.depthRisk || 0} pts
                </span>
              </div>
              <div className="h-2 bg-[var(--terminal-surface)] rounded-full overflow-hidden">
                <div 
                  className={`h-full ${
                    (factors.depthRisk || 0) < 10 ? 'bg-green-500' : 
                    (factors.depthRisk || 0) < 20 ? 'bg-yellow-500' : 'bg-red-500'
                  }`}
                  style={{ width: `${Math.min(100, (factors.depthRisk || 0) * 3.33)}%` }}
                />
              </div>
              {factors.bidDepth > 0 && (
                <div className="flex gap-4 text-xs text-[var(--terminal-text-dim)] mt-2 mono">
                  <span>Bid depth: ${factors.bidDepth.toLocaleString()}</span>
                  <span>Ask depth: ${factors.askDepth.toLocaleString()}</span>
                </div>
              )}
            </div>
            
            {/* Time Risk */}
            <div className="bg-[var(--terminal-bg)] border border-[var(--terminal-border)] rounded-lg p-4">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-[var(--terminal-text-dim)] font-mono">Time Until Resolution</span>
                <span className={`font-bold mono ${getScoreColor(factors.timeRisk || 0)}`}>
                  {factors.timeRisk || 0} pts
                </span>
              </div>
              <div className="h-2 bg-[var(--terminal-surface)] rounded-full overflow-hidden">
                <div 
                  className={`h-full ${
                    (factors.timeRisk || 0) < 10 ? 'bg-green-500' : 
                    (factors.timeRisk || 0) < 20 ? 'bg-yellow-500' : 'bg-red-500'
                  }`}
                  style={{ width: `${Math.min(100, (factors.timeRisk || 0) * 3.33)}%` }}
                />
              </div>
              <p className="text-xs text-[var(--terminal-text-dim)] mt-2 mono">
                {factors.hoursUntilEnd > 0 
                  ? `${Math.floor(factors.hoursUntilEnd / 24)}d ${Math.floor(factors.hoursUntilEnd % 24)}h remaining`
                  : 'Market ended'
                }
              </p>
            </div>
          </div>
        </div>
        
        {/* Risk Interpretation */}
        <div className={`border rounded-lg p-4 ${getScoreBg(riskScore)}`}>
          <h4 className="text-sm font-semibold mb-2 font-mono uppercase tracking-wider">
            Interpretation
          </h4>
          <p className="text-sm text-[var(--terminal-text)] leading-relaxed">
            {riskScore < 30 && (
              <>
                <span className="text-green-400 font-semibold">Low Risk:</span> This market has favorable conditions for LPs. 
                Good liquidity depth, reasonable spreads, and sufficient time until resolution reduce the risk of providing liquidity.
              </>
            )}
            {riskScore >= 30 && riskScore < 60 && (
              <>
                <span className="text-yellow-400 font-semibold">Medium Risk:</span> This market has moderate risk factors. 
                Consider the spread size and time until resolution carefully. Monitor the market closely if providing liquidity.
              </>
            )}
            {riskScore >= 60 && (
              <>
                <span className="text-red-400 font-semibold">High Risk:</span> This market has concerning risk factors. 
                Wide spreads, low depth, or imminent resolution make this a risky LP opportunity. Only provide liquidity if you understand and accept these risks.
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
