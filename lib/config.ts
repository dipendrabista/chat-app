/**
 * Application Configuration
 * 
 * Environment and feature flags
 */

export const config = {
  // Development mode - use mock data when backend is unavailable
  useMockData: process.env.NEXT_PUBLIC_USE_MOCK_DATA === 'true' || process.env.NODE_ENV === 'development',
  
  // API Configuration
  apiUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api',
  wsUrl: process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:3000',
  
  // Feature flags
  enableWebSocket: process.env.NEXT_PUBLIC_ENABLE_WS !== 'false',
  enableMockData: process.env.NEXT_PUBLIC_USE_MOCK_DATA === 'true',
};

