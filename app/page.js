'use client';

import { useState, useEffect } from 'react';
import FilterPanel from '@/components/FilterPanel';
import MarketTable from '@/components/MarketTable';
import LPCalculator from '@/components/LPCalculator';
import RiskScoreCard from '@/components/RiskScoreCard';
import SafeMarketsPanel from '@/components/SafeMarketsPanel';
import { filterSafeMarkets } from '@/lib/utils';

export default function Home() {
  // State management
  const [markets, setMarkets] = useState([]);
  const [filteredMarkets, setFilteredMarkets] = useState([]);
  const [safeMarkets, setSafeMarkets] = useState([]);
  const [selectedMarket, setSelectedMarket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [activeTab, setActiveTab] = useState('all'); // 'all' or 'safe'
  const [filters, setFilters] = useState({
    categories: [],
    minHoursLeft: 0,
    maxHoursLeft: 2160, // 90 days
    sortBy: 'lpScore'
  });
  
  // Fetch markets on component mount
  useEffect(() => {
    fetchMarkets();
  }, []);
  
  // Filter markets when filters change
  useEffect(() => {
    applyFilters();
  }, [markets, filters]);
  
  /**
   * Fetch markets from API
   */
  const fetchMarkets = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        limit: '100',
        sortBy: filters.sortBy
      });
      
      if (filters.categories.length > 0) {
        params.append('categories', filters.categories.join(','));
      }
      
      if (filters.minHoursLeft) {
        params.append('minHoursLeft', filters.minHoursLeft.toString());
      }
      
      if (filters.maxHoursLeft) {
        params.append('maxHoursLeft', filters.maxHoursLeft.toString());
      }
      
      const response = await fetch(`/api/markets?${params}`);
      const data = await response.json();
      
      if (data.success) {
        setMarkets(data.markets || []);
      } else {
        console.error('Failed to fetch markets:', data.error);
        setMarkets([]);
      }
    } catch (error) {
      console.error('Error fetching markets:', error);
      setMarkets([]);
    } finally {
      setLoading(false);
    }
  };
  
  /**
   * Apply filters to markets
   */
  const applyFilters = () => {
    let filtered = [...markets];
    
    // Filter by category
    if (filters.categories.length > 0) {
      filtered = filtered.filter(market => {
        const marketCategory = market.category?.toLowerCase() || '';
        const marketTags = (market.tags || []).map(t => t.toLowerCase());
        
        return filters.categories.some(cat => 
          marketCategory.includes(cat.toLowerCase()) ||
          marketTags.some(tag => tag.includes(cat.toLowerCase()))
        );
      });
    }
    
    // Filter by time
    const now = Date.now();
    filtered = filtered.filter(market => {
      if (!market.endDate) return false;
      
      const endDate = new Date(market.endDate).getTime();
      const hoursLeft = (endDate - now) / (1000 * 60 * 60);
      
      if (filters.minHoursLeft && hoursLeft < filters.minHoursLeft) return false;
      if (filters.maxHoursLeft && hoursLeft > filters.maxHoursLeft) return false;
      
      return true;
    });
    
    // Sort
    filtered.sort((a, b) => {
      const aValue = a[filters.sortBy] || 0;
      const bValue = b[filters.sortBy] || 0;
      return bValue - aValue;
    });
    
    setFilteredMarkets(filtered);
    
    // Filter safe markets
    const safe = filterSafeMarkets(filtered);
    setSafeMarkets(safe);
  };
  
  /**
   * Analyze selected market with orderbook data
   */
  const analyzeMarket = async (market) => {
    setSelectedMarket(market);
    setAnalyzing(true);
    
    try {
      // Fetch detailed analysis
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ marketIds: [market.id], lpAmount: 1000 })
      });
      
      const data = await response.json();
      
      if (data.success && data.markets.length > 0) {
        setSelectedMarket(data.markets[0]);
      }
    } catch (error) {
      console.error('Error analyzing market:', error);
    } finally {
      setAnalyzing(false);
    }
  };
  
  /**
   * Handle filter changes
   */
  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
  };
  
  /**
   * Refresh data
   */
  const handleRefresh = () => {
    fetchMarkets();
    if (selectedMarket) {
      analyzeMarket(selectedMarket);
    }
  };
  
  return (
    <div className="min-h-screen terminal-grid">
      {/* Scanline effect */}
      <div className="scanline" />
      
      {/* Header */}
      <header className="bg-[var(--terminal-surface)] border-b-2 border-[var(--terminal-accent)] sticky top-0 z-50">
        <div className="max-w-[1800px] mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-[var(--terminal-accent)] rounded-lg flex items-center justify-center">
                  <span className="text-[var(--terminal-bg)] text-xl font-bold">₱</span>
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-[var(--terminal-accent)] font-mono uppercase tracking-wider">
                    Polymarket LP Analyzer
                  </h1>
                  <p className="text-xs text-[var(--terminal-text-dim)] font-mono">
                    Real-time liquidity provider opportunity scanner
                  </p>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-sm font-mono">
                <span className="live-indicator w-2 h-2 bg-[var(--terminal-success)] rounded-full"></span>
                <span className="text-[var(--terminal-text-dim)]">Live Data</span>
              </div>
              
              <button
                onClick={handleRefresh}
                disabled={loading}
                className="btn-secondary flex items-center gap-2"
              >
                <span>{loading ? '⟳' : '↻'}</span>
                Refresh
              </button>
            </div>
          </div>
        </div>
      </header>
      
      {/* Main Content */}
      <main className="max-w-[1800px] mx-auto px-6 py-8">
        <div className="grid grid-cols-12 gap-6">
          {/* Left Sidebar - Filters */}
          <div className="col-span-3">
            <FilterPanel 
              filters={filters} 
              onChange={handleFilterChange}
            />
            
            {/* Stats Card */}
            <div className="mt-6 bg-[var(--terminal-surface)] border border-[var(--terminal-border)] rounded-lg p-4">
              <h4 className="text-sm font-semibold text-[var(--terminal-text-dim)] font-mono uppercase tracking-wider mb-4">
                Quick Stats
              </h4>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-[var(--terminal-text-dim)] font-mono">Total Markets</span>
                  <span className="text-lg font-bold text-[var(--terminal-accent)] mono">{markets.length}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-[var(--terminal-text-dim)] font-mono">Filtered</span>
                  <span className="text-lg font-bold text-[var(--terminal-text)] mono">{filteredMarkets.length}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-[var(--terminal-text-dim)] font-mono">Safe Markets</span>
                  <span className="text-lg font-bold text-[var(--terminal-success)] mono">{safeMarkets.length}</span>
                </div>
              </div>
            </div>
          </div>
          
          {/* Center - Market List */}
          <div className="col-span-6 space-y-6">
            {/* Tabs */}
            <div className="flex gap-2 bg-[var(--terminal-surface)] border border-[var(--terminal-border)] rounded-lg p-1">
              <button
                onClick={() => setActiveTab('all')}
                className={`flex-1 py-2 px-4 rounded font-mono text-sm uppercase tracking-wide transition-all ${
                  activeTab === 'all'
                    ? 'bg-[var(--terminal-accent)] text-[var(--terminal-bg)] font-semibold'
                    : 'text-[var(--terminal-text-dim)] hover:text-[var(--terminal-text)]'
                }`}
              >
                All Markets ({filteredMarkets.length})
              </button>
              <button
                onClick={() => setActiveTab('safe')}
                className={`flex-1 py-2 px-4 rounded font-mono text-sm uppercase tracking-wide transition-all ${
                  activeTab === 'safe'
                    ? 'bg-[var(--terminal-success)] text-[var(--terminal-bg)] font-semibold'
                    : 'text-[var(--terminal-text-dim)] hover:text-[var(--terminal-text)]'
                }`}
              >
                Safe Opportunities ({safeMarkets.length})
              </button>
            </div>
            
            {/* Loading State */}
            {loading && (
              <div className="bg-[var(--terminal-surface)] border border-[var(--terminal-border)] rounded-lg p-12 flex items-center justify-center">
                <div className="text-center">
                  <div className="spinner mx-auto mb-4"></div>
                  <p className="text-[var(--terminal-text-dim)] font-mono">Loading markets...</p>
                </div>
              </div>
            )}
            
            {/* Content */}
            {!loading && (
              <>
                {activeTab === 'all' && (
                  <MarketTable 
                    markets={filteredMarkets} 
                    onSelectMarket={analyzeMarket}
                    selectedMarket={selectedMarket}
                  />
                )}
                
                {activeTab === 'safe' && (
                  <SafeMarketsPanel 
                    markets={safeMarkets}
                    onSelectMarket={analyzeMarket}
                  />
                )}
              </>
            )}
          </div>
          
          {/* Right Sidebar - Analysis */}
          <div className="col-span-3 space-y-6">
            {analyzing && (
              <div className="bg-[var(--terminal-surface)] border border-[var(--terminal-border)] rounded-lg p-8 flex items-center justify-center">
                <div className="text-center">
                  <div className="spinner mx-auto mb-4"></div>
                  <p className="text-[var(--terminal-text-dim)] font-mono text-sm">Analyzing market...</p>
                </div>
              </div>
            )}
            
            {!analyzing && (
              <>
                <LPCalculator market={selectedMarket} />
                <RiskScoreCard market={selectedMarket} />
              </>
            )}
          </div>
        </div>
      </main>
      
      {/* Footer */}
      <footer className="bg-[var(--terminal-surface)] border-t border-[var(--terminal-border)] mt-12">
        <div className="max-w-[1800px] mx-auto px-6 py-6">
          <div className="flex items-center justify-between text-sm text-[var(--terminal-text-dim)] font-mono">
            <p>
              Built with Next.js • Data from Polymarket Gamma & CLOB APIs
            </p>
            <p>
              ⚠️ For informational purposes only. Not financial advice.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
