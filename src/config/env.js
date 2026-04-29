/**
 * Environment Configuration
 * 
 * In production, use react-native-config or a backend proxy
 * to avoid exposing API keys in client-side code.
 * 
 * Setup options:
 * 1. Install react-native-config: npm install react-native-config
 *    Then create .env file with GOOGLE_GEOCODING_API_KEY=your_key
 * 
 * 2. Use a backend proxy (recommended for production):
 *    Route geocoding requests through your server
 *    e.g., https://your-api.com/geocode?lat=x&lng=y
 * 
 * 3. For development, keys are set below as defaults.
 */

// If using react-native-config, uncomment below:
// import Config from 'react-native-config';

const ENV = {
  // Google Geocoding API — Primary provider
  GOOGLE_GEOCODING_API_KEY:
    // Config?.GOOGLE_GEOCODING_API_KEY ||
    'AIzaSyCzu2tHmaSyqzWCIdfC_BWWKEyGhdcNKDY',

  // LocationIQ — Secondary/fallback provider
  LOCATIONIQ_API_KEY:
    // Config?.LOCATIONIQ_API_KEY ||
    'pk.e2e68619a0bccebb228c1464cf6e10d4',

  // Optional: Backend proxy URL (recommended for production)
  // Set this to route requests through your server instead of
  // calling Google/LocationIQ directly from the client.
  // GEOCODE_PROXY_URL: Config?.GEOCODE_PROXY_URL || null,
  GEOCODE_PROXY_URL: null,
};

export default ENV;
