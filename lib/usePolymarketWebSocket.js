/**
 * usePolymarketWebSocket Hook
 * 
 * Optional: Connect to Polymarket WebSocket for real-time price updates
 * WebSocket endpoint: wss://ws-subscriptions-clob.polymarket.com/ws/market/{marketId}
 * 
 * Usage:
 * const { connected, subscribe, unsubscribe, data } = usePolymarketWebSocket();
 * 
 * subscribe(marketId);
 */

import { useState, useEffect, useRef } from 'react';

export function usePolymarketWebSocket() {
  const [connected, setConnected] = useState(false);
  const [data, setData] = useState({});
  const ws = useRef(null);
  const subscriptions = useRef(new Set());
  
  useEffect(() => {
    // Initialize WebSocket connection
    const connect = () => {
      try {
        ws.current = new WebSocket('wss://ws-subscriptions-clob.polymarket.com/ws/');
        
        ws.current.onopen = () => {
          console.log('WebSocket connected');
          setConnected(true);
          
          // Resubscribe to all markets
          subscriptions.current.forEach(marketId => {
            subscribe(marketId);
          });
        };
        
        ws.current.onmessage = (event) => {
          try {
            const message = JSON.parse(event.data);
            
            // Update data for this market
            if (message.market) {
              setData(prev => ({
                ...prev,
                [message.market]: message
              }));
            }
          } catch (error) {
            console.error('WebSocket message error:', error);
          }
        };
        
        ws.current.onerror = (error) => {
          console.error('WebSocket error:', error);
        };
        
        ws.current.onclose = () => {
          console.log('WebSocket disconnected');
          setConnected(false);
          
          // Attempt to reconnect after 5 seconds
          setTimeout(() => {
            connect();
          }, 5000);
        };
      } catch (error) {
        console.error('WebSocket connection error:', error);
      }
    };
    
    connect();
    
    // Cleanup on unmount
    return () => {
      if (ws.current) {
        ws.current.close();
      }
    };
  }, []);
  
  const subscribe = (marketId) => {
    if (!ws.current || ws.current.readyState !== WebSocket.OPEN) {
      console.warn('WebSocket not connected');
      return;
    }
    
    subscriptions.current.add(marketId);
    
    ws.current.send(JSON.stringify({
      type: 'subscribe',
      market: marketId
    }));
  };
  
  const unsubscribe = (marketId) => {
    if (!ws.current || ws.current.readyState !== WebSocket.OPEN) {
      return;
    }
    
    subscriptions.current.delete(marketId);
    
    ws.current.send(JSON.stringify({
      type: 'unsubscribe',
      market: marketId
    }));
  };
  
  return {
    connected,
    subscribe,
    unsubscribe,
    data
  };
}

/**
 * To use this in your app:
 * 
 * 1. Import in your component:
 *    import { usePolymarketWebSocket } from '@/lib/usePolymarketWebSocket';
 * 
 * 2. Initialize in component:
 *    const { connected, subscribe, data } = usePolymarketWebSocket();
 * 
 * 3. Subscribe to markets:
 *    useEffect(() => {
 *      if (selectedMarket) {
 *        subscribe(selectedMarket.id);
 *      }
 *    }, [selectedMarket]);
 * 
 * 4. Access live data:
 *    const liveData = data[selectedMarket.id];
 */
