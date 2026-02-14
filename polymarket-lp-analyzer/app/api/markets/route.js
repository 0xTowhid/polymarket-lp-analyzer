/**
 * API Route: /api/markets
 * Fetches markets from Polymarket Gamma API with filtering capabilities
 */

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    
    // Extract query parameters
    const categories = searchParams.get('categories'); // Comma-separated categories
    const minHoursLeft = searchParams.get('minHoursLeft');
    const maxHoursLeft = searchParams.get('maxHoursLeft');
    const limit = searchParams.get('limit') || '100';
    const sortBy = searchParams.get('sortBy') || 'volume'; // volume, liquidity, lpScore
    
    // Build Gamma API URL
    const params = new URLSearchParams({
      closed: 'false',
      active: 'true',
      limit: limit
    });
    
    console.log('Fetching markets from Polymarket Gamma API...');
    
    // Fetch from Polymarket Gamma API
    const response = await fetch(
      `https://gamma-api.polymarket.com/markets?${params}`,
      {
        headers: {
          'Accept': 'application/json',
        },
        // Cache for 60 seconds to reduce API load
        next: { revalidate: 60 }
      }
    );
    
    if (!response.ok) {
      throw new Error(`Gamma API error: ${response.status}`);
    }
    
    let markets = await response.json();
    
    // Ensure we have an array
    if (!Array.isArray(markets)) {
      markets = [];
    }
    
    console.log(`Fetched ${markets.length} markets from Gamma API`);
    
    // Filter by category if specified
    if (categories) {
      const categoryList = categories.toLowerCase().split(',').map(c => c.trim());
      markets = markets.filter(market => {
        const marketTags = market.tags || [];
        const marketCategory = market.category?.toLowerCase() || '';
        
        return categoryList.some(cat => 
          marketCategory.includes(cat) || 
          marketTags.some(tag => tag.toLowerCase().includes(cat))
        );
      });
      console.log(`Filtered to ${markets.length} markets by category: ${categories}`);
    }
    
    // Filter by time until resolution
    if (minHoursLeft || maxHoursLeft) {
      const now = Date.now();
      markets = markets.filter(market => {
        if (!market.endDate) return false;
        
        const endDate = new Date(market.endDate).getTime();
        const hoursLeft = (endDate - now) / (1000 * 60 * 60);
        
        if (minHoursLeft && hoursLeft < parseInt(minHoursLeft)) return false;
        if (maxHoursLeft && hoursLeft > parseInt(maxHoursLeft)) return false;
        
        return true;
      });
      console.log(`Filtered to ${markets.length} markets by time range`);
    }
    
    // Add computed fields for sorting
    markets = markets.map(market => {
      const volume24hr = parseFloat(market.volume24hr || 0);
      const liquidityNum = parseFloat(market.liquidityNum || 0);
      const volume1wk = parseFloat(market.volume1wk || 0);
      
      // Calculate LP score (volume-to-liquidity ratio)
      const avgWeeklyVolume = (volume24hr * 7 + volume1wk) / 2;
      const lpScore = liquidityNum > 0 ? (avgWeeklyVolume / liquidityNum) * 100 : 0;
      
      return {
        ...market,
        volume24hr,
        liquidityNum,
        volume1wk,
        lpScore: parseFloat(lpScore.toFixed(2))
      };
    });
    
    // Sort markets
    switch(sortBy) {
      case 'lpScore':
        markets.sort((a, b) => b.lpScore - a.lpScore);
        break;
      case 'liquidity':
        markets.sort((a, b) => b.liquidityNum - a.liquidityNum);
        break;
      case 'volume':
      default:
        markets.sort((a, b) => b.volume24hr - a.volume24hr);
        break;
    }
    
    return Response.json({
      success: true,
      count: markets.length,
      markets: markets
    });
    
  } catch (error) {
    console.error('Error fetching markets:', error);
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
