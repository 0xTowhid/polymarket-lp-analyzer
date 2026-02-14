/**
 * API Route: /api/analyze
 * Performs comprehensive analysis of markets including orderbook data and risk scoring
 */

import { computeRiskScore, estimateLPReturns, rankLPMarkets } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  try {
    const body = await request.json();
    const { marketIds, lpAmount = 1000 } = body;
    
    console.log(`Analyzing markets with LP amount: $${lpAmount}`);
    
    // Fetch all active markets
    const marketsResponse = await fetch(
      `${request.nextUrl.origin}/api/markets?limit=100`,
      { cache: 'no-store' }
    );
    
    if (!marketsResponse.ok) {
      throw new Error('Failed to fetch markets');
    }
    
    const marketsData = await marketsResponse.json();
    let markets = marketsData.markets || [];
    
    // Filter to specific market IDs if provided
    if (marketIds && Array.isArray(marketIds) && marketIds.length > 0) {
      markets = markets.filter(m => marketIds.includes(m.id));
    }
    
    console.log(`Analyzing ${markets.length} markets`);
    
    // Limit to top 20 markets by volume to avoid rate limiting
    markets = markets
      .sort((a, b) => (b.volume24hr || 0) - (a.volume24hr || 0))
      .slice(0, 20);
    
    // Enrich markets with orderbook data and compute metrics
    const enrichedMarkets = await Promise.all(
      markets.map(async (market) => {
        let orderbook = null;
        let riskData = null;
        
        try {
          // Fetch orderbook if we have token IDs
          if (market.clobTokenIds && market.clobTokenIds.length > 0) {
            const tokenId = market.clobTokenIds[0];
            
            const orderbookResponse = await fetch(
              `${request.nextUrl.origin}/api/orderbook?tokenId=${tokenId}`,
              { cache: 'no-store' }
            );
            
            if (orderbookResponse.ok) {
              const orderbookData = await orderbookResponse.json();
              orderbook = orderbookData.orderbook;
            }
          }
          
          // Compute risk score
          riskData = computeRiskScore(market, orderbook);
          
        } catch (error) {
          console.error(`Error processing market ${market.id}:`, error);
          // Continue with null orderbook/risk data
          riskData = computeRiskScore(market, null);
        }
        
        // Calculate LP returns
        const returns = estimateLPReturns(market, lpAmount);
        
        return {
          ...market,
          orderbook: orderbook ? {
            bidCount: orderbook.bids.length,
            askCount: orderbook.asks.length,
            bestBid: orderbook.bids[0]?.price || null,
            bestAsk: orderbook.asks[0]?.price || null,
            spread: orderbook.bids[0] && orderbook.asks[0] 
              ? orderbook.asks[0].price - orderbook.bids[0].price 
              : null
          } : null,
          riskScore: riskData.score,
          riskLevel: riskData.level,
          riskFactors: riskData.factors,
          lpReturns: returns
        };
      })
    );
    
    // Rank by LP score
    const rankedMarkets = rankLPMarkets(enrichedMarkets);
    
    console.log(`Analysis complete for ${rankedMarkets.length} markets`);
    
    return Response.json({
      success: true,
      count: rankedMarkets.length,
      lpAmount: lpAmount,
      markets: rankedMarkets
    });
    
  } catch (error) {
    console.error('Error analyzing markets:', error);
    return Response.json(
      { 
        success: false, 
        error: error.message,
        markets: []
      },
      { status: 500 }
    );
  }
}
