/**
 * API Route: /api/orderbook
 * Fetches orderbook data from Polymarket CLOB API for a specific token
 */

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const tokenId = searchParams.get('tokenId');
    
    if (!tokenId) {
      return Response.json(
        { 
          success: false, 
          error: 'tokenId parameter is required' 
        },
        { status: 400 }
      );
    }
    
    console.log(`Fetching orderbook for token: ${tokenId}`);
    
    // Fetch from Polymarket CLOB API
    const response = await fetch(
      `https://clob.polymarket.com/book?token_id=${tokenId}`,
      {
        headers: {
          'Accept': 'application/json',
        },
        // Cache for 30 seconds (orderbooks update frequently)
        next: { revalidate: 30 }
      }
    );
    
    if (!response.ok) {
      throw new Error(`CLOB API error: ${response.status}`);
    }
    
    const orderbook = await response.json();
    
    // Process orderbook to ensure proper format
    const processedOrderbook = {
      bids: (orderbook.bids || []).map(bid => ({
        price: parseFloat(bid.price || 0),
        size: parseFloat(bid.size || 0)
      })),
      asks: (orderbook.asks || []).map(ask => ({
        price: parseFloat(ask.price || 0),
        size: parseFloat(ask.size || 0)
      })),
      timestamp: orderbook.timestamp || Date.now()
    };
    
    // Calculate spread if we have both bids and asks
    let spread = null;
    if (processedOrderbook.bids.length > 0 && processedOrderbook.asks.length > 0) {
      const bestBid = processedOrderbook.bids[0].price;
      const bestAsk = processedOrderbook.asks[0].price;
      spread = bestAsk - bestBid;
    }
    
    console.log(`Orderbook fetched: ${processedOrderbook.bids.length} bids, ${processedOrderbook.asks.length} asks, spread: ${spread}`);
    
    return Response.json({
      success: true,
      orderbook: processedOrderbook,
      spread: spread,
      tokenId: tokenId
    });
    
  } catch (error) {
    console.error('Error fetching orderbook:', error);
    return Response.json(
      { 
        success: false, 
        error: error.message,
        orderbook: null
      },
      { status: 500 }
    );
  }
}
