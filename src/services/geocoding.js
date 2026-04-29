/**
 * Geocoding Service — Production-Ready Reverse Geocoding
 *
 * Primary (MANDATORY): Google Geocoding API
 * Fallback (SECONDARY):  LocationIQ API — only used when Google is completely unreachable
 *
 * Features:
 *  • Google is MANDATORY — its response is always used when available
 *  • LocationIQ only kicks in on network/timeout failures (NOT on API errors)
 *  • In-memory LRU cache (configurable size)
 *  • Auto-retry on network failure (1 retry)
 *  • Configurable timeout (default 10s)
 *  • Debounce helper for map-movement use cases
 *  • Structured address extraction (city, state, pincode)
 */

import ENV from '../config/env';

// ─── Configuration ──────────────────────────────────────────────────────────

const CONFIG = {
  TIMEOUT_MS: 10000,        // 10 second timeout per request
  MAX_RETRIES: 1,           // Retry once on network failure
  CACHE_MAX_SIZE: 50,       // Max cached entries
  COORD_PRECISION: 5,       // Decimal places for cache key rounding
  DEBOUNCE_MS: 500,         // Default debounce delay
};

// ─── In-Memory LRU Cache ───────────────────────────────────────────────────

const cache = new Map();

/**
 * Generate a cache key from coordinates.
 * Rounds to COORD_PRECISION decimals to group nearby points.
 */
const getCacheKey = (lat, lng) => {
  const p = CONFIG.COORD_PRECISION;
  return `${parseFloat(lat).toFixed(p)},${parseFloat(lng).toFixed(p)}`;
};

/**
 * Get a cached result if available (moves entry to front = LRU).
 */
const getFromCache = (key) => {
  if (!cache.has(key)) return null;
  const value = cache.get(key);
  // Move to end (most recently used)
  cache.delete(key);
  cache.set(key, value);
  return value;
};

/**
 * Store a result in cache, evicting oldest if over max size.
 */
const setCache = (key, value) => {
  if (cache.has(key)) cache.delete(key);
  cache.set(key, value);
  // Evict oldest entries if over limit
  if (cache.size > CONFIG.CACHE_MAX_SIZE) {
    const firstKey = cache.keys().next().value;
    cache.delete(firstKey);
  }
};

/**
 * Clear the entire geocoding cache.
 */
export const clearGeoCache = () => cache.clear();

// ─── Fetch with Timeout ────────────────────────────────────────────────────

/**
 * Wrapper around fetch that aborts after TIMEOUT_MS.
 */
const fetchWithTimeout = async (url, timeoutMs = CONFIG.TIMEOUT_MS) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);
    return response;
  } catch (error) {
    clearTimeout(timer);
    if (error.name === 'AbortError') {
      throw new Error('GEOCODE_TIMEOUT: Request timed out');
    }
    throw error;
  }
};

// ─── Google Geocoding API (MANDATORY Primary) ───────────────────────────────

/**
 * Parse Google Geocoding API response into a structured address object.
 */
const parseGoogleResponse = (data) => {
  if (!data || !data.results?.length) {
    return null;
  }

  // Handle specific Google statuses
  if (data.status === 'ZERO_RESULTS') {
    return {
      fullAddress: 'Address not found',
      city: '',
      state: '',
      pincode: '',
      country: '',
      road: '',
      suburb: '',
      stateCode: '',
      countryCode: '',
      provider: 'google',
    };
  }

  if (data.status !== 'OK') {
    // Non-OK status — log for debugging but return null
    console.warn(`[Geocoding] Google API status: ${data.status}`, data.error_message || '');
    return null;
  }

  const result = data.results[0];
  const components = result.address_components || [];

  // Helper to extract a component by type
  const getComponent = (type) => {
    const comp = components.find((c) => c.types.includes(type));
    return comp?.long_name || '';
  };

  const getComponentShort = (type) => {
    const comp = components.find((c) => c.types.includes(type));
    return comp?.short_name || '';
  };

  return {
    fullAddress: result.formatted_address || '',
    city:
      getComponent('locality') ||
      getComponent('sublocality_level_1') ||
      getComponent('administrative_area_level_2') ||
      '',
    state: getComponent('administrative_area_level_1') || '',
    pincode: getComponent('postal_code') || '',
    country: getComponent('country') || '',
    road:
      getComponent('route') ||
      getComponent('sublocality_level_2') ||
      '',
    suburb:
      getComponent('sublocality_level_1') ||
      getComponent('neighborhood') ||
      '',
    stateCode: getComponentShort('administrative_area_level_1') || '',
    countryCode: getComponentShort('country') || '',
    provider: 'google',
  };
};

/**
 * Call Google Geocoding API for reverse geocoding.
 * This is the MANDATORY primary provider.
 *
 * @returns {Object|null} Parsed address or null
 * @throws {Error} On network/timeout failure (allows retry/fallback)
 */
const reverseGeocodeGoogle = async (lat, lng) => {
  const apiKey = ENV.GOOGLE_GEOCODING_API_KEY;
  if (!apiKey) {
    console.error('[Geocoding] ❌ Google API key not configured — this is required');
    return null;
  }

  const url = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${apiKey}`;

  console.log('[Geocoding] 🔍 Calling Google Geocoding API...');
  const response = await fetchWithTimeout(url);

  if (!response.ok) {
    // HTTP error — throw so retry/fallback can handle it
    throw new Error(`Google Geocoding HTTP ${response.status}`);
  }

  const data = await response.json();
  console.log(`[Geocoding] Google API response status: ${data.status}`);

  const parsed = parseGoogleResponse(data);

  if (parsed) {
    console.log(`[Geocoding] ✅ Google address resolved: ${parsed.fullAddress}`);
  } else {
    console.warn(`[Geocoding] ⚠️ Google returned status "${data.status}" — no usable result`);
  }

  return parsed;
};

// ─── LocationIQ API (SECONDARY Fallback) ────────────────────────────────────

/**
 * Parse LocationIQ response into the same structured address format.
 */
const parseLocationIQResponse = (data) => {
  if (!data || !data.display_name) return null;

  const addr = data.address || {};

  return {
    fullAddress: data.display_name || '',
    city: addr.city || addr.town || addr.village || '',
    state: addr.state || '',
    pincode: addr.postcode || '',
    country: addr.country || '',
    road: addr.road || '',
    suburb: addr.suburb || addr.neighbourhood || '',
    stateCode: addr.state_code || '',
    countryCode: addr.country_code?.toUpperCase() || '',
    provider: 'locationiq',
  };
};

/**
 * Call LocationIQ API for reverse geocoding.
 * ONLY used as a last resort when Google is completely unreachable.
 */
const reverseGeocodeLocationIQ = async (lat, lng) => {
  const apiKey = ENV.LOCATIONIQ_API_KEY;
  if (!apiKey) {
    console.warn('[Geocoding] LocationIQ API key not configured');
    return null;
  }

  const url = `https://us1.locationiq.com/v1/reverse?key=${apiKey}&lat=${lat}&lon=${lng}&format=json`;

  console.log('[Geocoding] 🔄 Calling LocationIQ API (fallback)...');
  const response = await fetchWithTimeout(url);
  if (!response.ok) {
    throw new Error(`LocationIQ HTTP ${response.status}`);
  }

  const data = await response.json();
  const parsed = parseLocationIQResponse(data);

  if (parsed) {
    console.log(`[Geocoding] ✅ LocationIQ address resolved: ${parsed.fullAddress}`);
  }

  return parsed;
};

// ─── Helpers: Check if error is a network/connectivity issue ────────────────

/**
 * Returns true if the error indicates a network/connectivity problem
 * (as opposed to an API-level error like invalid key or quota exceeded).
 */
const isNetworkError = (error) => {
  const msg = error?.message || '';
  return (
    msg.includes('Network') ||
    msg.includes('GEOCODE_TIMEOUT') ||
    msg.includes('Failed to fetch') ||
    msg.includes('fetch') ||
    msg.includes('AbortError') ||
    msg.includes('TypeError')
  );
};

// ─── Main Geocoding Function ────────────────────────────────────────────────

/**
 * Get a structured address from coordinates.
 *
 * IMPORTANT: Google Geocoding API is MANDATORY.
 * LocationIQ is ONLY used when Google is completely unreachable (network/timeout).
 * If Google returns an API error (e.g., invalid key, quota exceeded), we do NOT
 * silently fall back — we return the Google error so the developer can fix it.
 *
 * Strategy:
 *  1. Check cache
 *  2. Call Google Geocoding API (mandatory)
 *  3. If Google responds (even with error status) → use Google's result or return null
 *  4. If Google is UNREACHABLE (network/timeout) → fall back to LocationIQ
 *  5. Retry once on network errors
 *
 * @param {number} lat - Latitude
 * @param {number} lng - Longitude
 * @param {Object} options - Optional configuration
 * @param {boolean} options.skipCache - Skip cache lookup (default: false)
 * @param {string} options.forceProvider - Force a specific provider ('google' | 'locationiq')
 * @returns {Promise<Object|null>} Structured address object or null on failure
 */
export const getAddressFromCoords = async (lat, lng, options = {}) => {
  const { skipCache = false, forceProvider = null } = options;

  // ── Validate inputs ──
  if (typeof lat !== 'number' || typeof lng !== 'number' || isNaN(lat) || isNaN(lng)) {
    console.error('[Geocoding] Invalid coordinates:', { lat, lng });
    return null;
  }

  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
    console.error('[Geocoding] Coordinates out of range:', { lat, lng });
    return null;
  }

  // ── Check cache ──
  const cacheKey = getCacheKey(lat, lng);
  if (!skipCache) {
    const cached = getFromCache(cacheKey);
    if (cached) {
      console.log('[Geocoding] 📦 Cache hit:', cacheKey);
      return { ...cached, fromCache: true };
    }
  }

  // ── Attempt geocoding with retry ──
  let lastError = null;

  for (let attempt = 0; attempt <= CONFIG.MAX_RETRIES; attempt++) {
    try {
      let result = null;

      if (forceProvider === 'locationiq') {
        // Explicitly forced LocationIQ
        result = await reverseGeocodeLocationIQ(lat, lng);
      } else if (forceProvider === 'google') {
        // Explicitly forced Google only — no fallback
        result = await reverseGeocodeGoogle(lat, lng);
      } else {
        // ── DEFAULT FLOW: Google MANDATORY, LocationIQ only on network failure ──
        try {
          result = await reverseGeocodeGoogle(lat, lng);

          // Google responded (might be null if API error like REQUEST_DENIED)
          // We do NOT fall back to LocationIQ for API errors — these need developer attention
          if (!result) {
            console.error(
              '[Geocoding] ❌ Google API returned no usable result. ' +
              'Check your API key, billing, and Geocoding API enablement in Google Cloud Console. ' +
              'NOT falling back to LocationIQ for API-level errors.'
            );
            // Still return null — do not silently serve LocationIQ data
            return null;
          }
        } catch (googleError) {
          // Google threw an error — check if it's a network issue
          if (isNetworkError(googleError)) {
            console.warn(
              `[Geocoding] 🌐 Google unreachable (attempt ${attempt + 1}): ${googleError.message}`,
              '→ falling back to LocationIQ'
            );
            // ONLY fall back to LocationIQ on network/timeout errors
            try {
              result = await reverseGeocodeLocationIQ(lat, lng);
            } catch (liqError) {
              console.warn('[Geocoding] LocationIQ also failed:', liqError.message);
              throw googleError; // Re-throw original error for retry logic
            }
          } else {
            // Non-network Google error — don't fallback, re-throw
            throw googleError;
          }
        }
      }

      if (result) {
        // Add coordinates to result
        result.latitude = lat;
        result.longitude = lng;
        result.fromCache = false;

        // Cache the result
        setCache(cacheKey, result);

        console.log(`[Geocoding] ✅ Success via ${result.provider} (attempt ${attempt + 1})`);
        return result;
      }
    } catch (error) {
      lastError = error;
      console.warn(
        `[Geocoding] Attempt ${attempt + 1} failed:`,
        error.message
      );

      // Only retry on network errors
      if (attempt < CONFIG.MAX_RETRIES && isNetworkError(error)) {
        console.log(`[Geocoding] ⏳ Retrying in 1s... (attempt ${attempt + 2})`);
        await new Promise((resolve) => setTimeout(resolve, 1000));
        continue;
      }
      break;
    }
  }

  console.error('[Geocoding] ❌ All attempts failed:', lastError?.message);
  return null;
};

// ─── Convenience: Get formatted address string only ─────────────────────────

/**
 * Simple wrapper that returns just the formatted address string.
 *
 * @param {number} lat - Latitude
 * @param {number} lng - Longitude
 * @returns {Promise<string|null>} Formatted address string or null
 */
export const getFormattedAddress = async (lat, lng) => {
  const result = await getAddressFromCoords(lat, lng);
  return result?.fullAddress || null;
};

// ─── Convenience: Get short display name (suburb, city) ─────────────────────

/**
 * Returns a short location label like "Koramangala, Bangalore".
 * Ideal for header location bars.
 *
 * @param {number} lat - Latitude
 * @param {number} lng - Longitude
 * @returns {Promise<string>} Short location name or fallback text
 */
export const getShortLocationName = async (lat, lng) => {
  const result = await getAddressFromCoords(lat, lng);
  if (!result) return 'Location detected';

  const suburb = result.suburb || result.road || '';
  const city = result.city || '';

  if (suburb && city) return `${suburb}, ${city}`;
  if (city) return city;
  if (suburb) return suburb;
  return result.fullAddress?.split(',').slice(0, 2).join(',').trim() || 'Location detected';
};

// ─── Debounce Utility ───────────────────────────────────────────────────────

/**
 * Creates a debounced version of getAddressFromCoords.
 * Useful when listening to map region changes.
 *
 * @param {number} delayMs - Debounce delay in milliseconds (default: 500ms)
 * @returns {Function} Debounced geocoding function
 *
 * Usage:
 *   const debouncedGeocode = createDebouncedGeocode(300);
 *   onRegionChange = (region) => {
 *     debouncedGeocode(region.latitude, region.longitude)
 *       .then(address => setAddress(address));
 *   };
 */
export const createDebouncedGeocode = (delayMs = CONFIG.DEBOUNCE_MS) => {
  let timeoutId = null;
  let rejectPrevious = null;

  return (lat, lng, options = {}) => {
    return new Promise((resolve, reject) => {
      // Cancel previous pending call
      if (timeoutId) clearTimeout(timeoutId);
      if (rejectPrevious) {
        rejectPrevious({ cancelled: true, message: 'Superseded by new request' });
      }

      rejectPrevious = reject;

      timeoutId = setTimeout(async () => {
        rejectPrevious = null;
        try {
          const result = await getAddressFromCoords(lat, lng, options);
          resolve(result);
        } catch (error) {
          reject(error);
        }
      }, delayMs);
    });
  };
};

// ─── Default Export ─────────────────────────────────────────────────────────

export default {
  getAddressFromCoords,
  getFormattedAddress,
  getShortLocationName,
  createDebouncedGeocode,
  clearGeoCache,
};
