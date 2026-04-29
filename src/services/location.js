/**
 * Location Service — High-Accuracy Device Location
 *
 * Uses react-native-geolocation-service with GPS + WiFi + cellular fusion
 * for delivery-app-grade accuracy (Swiggy/Zomato level).
 *
 * Features:
 *  • High-accuracy GPS + WiFi + cellular fusion (fused provider on Android)
 *  • Fallback: high accuracy → low accuracy → last known location
 *  • In-memory coordinate cache
 *  • Permission handling (Android + iOS)
 *  • Debounce support for map movement
 */

import { PermissionsAndroid, Platform } from 'react-native';
import Geolocation from 'react-native-geolocation-service';

// ─── Configuration ──────────────────────────────────────────────────────────

const LOCATION_CONFIG = {
  HIGH_ACCURACY: {
    enableHighAccuracy: true,   // Uses GPS + WiFi + cellular on Android
    timeout: 15000,             // 15 seconds
    maximumAge: 5000,           // Accept cached location up to 5s old
    forceRequestLocation: true, // Android: force fresh location
    showLocationDialog: true,   // Android: prompt user to enable GPS
  },
  LOW_ACCURACY: {
    enableHighAccuracy: false,  // WiFi + cellular only (faster, less accurate)
    timeout: 10000,             // 10 seconds
    maximumAge: 15000,          // Accept cached location up to 15s old
    forceRequestLocation: true,
    showLocationDialog: true,
  },
  LAST_RESORT: {
    enableHighAccuracy: false,
    timeout: 5000,
    maximumAge: 60000,          // Accept cached location up to 1 minute old
    forceRequestLocation: false,
    showLocationDialog: false,
  },
};

// ─── Last Known Location Cache ──────────────────────────────────────────────

let lastKnownLocation = null;
let lastLocationTimestamp = 0;

/**
 * Get the last known location from cache (if recent enough).
 * @param {number} maxAgeMs - Maximum age in milliseconds (default: 60s)
 * @returns {{ lat: number, lng: number, accuracy: number } | null}
 */
export const getLastKnownLocation = (maxAgeMs = 60000) => {
  if (!lastKnownLocation) return null;
  const age = Date.now() - lastLocationTimestamp;
  if (age > maxAgeMs) return null;
  return { ...lastKnownLocation };
};

/**
 * Update the cached last known location.
 */
const updateLastKnownLocation = (lat, lng, accuracy) => {
  lastKnownLocation = { lat, lng, accuracy };
  lastLocationTimestamp = Date.now();
};

/**
 * Clear the cached location.
 */
export const clearLocationCache = () => {
  lastKnownLocation = null;
  lastLocationTimestamp = 0;
};

// ─── Permission Handling ────────────────────────────────────────────────────

/**
 * Request location permission on Android.
 * iOS permissions are handled by the system when Geolocation is called.
 *
 * @returns {Promise<boolean>} Whether permission was granted
 */
export const requestLocationPermission = async () => {
  try {
    if (Platform.OS === 'android') {
      // Check if already granted
      const hasPermission = await PermissionsAndroid.check(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      );

      if (hasPermission) {
        console.log('[Location] Permission already granted');
        return true;
      }

      // Request fine location for GPS + WiFi + cellular accuracy
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        {
          title: 'Location Permission Required',
          message:
            'KaikariXpress needs access to your location to show nearby stores and provide fast delivery service.',
          buttonNeutral: 'Ask Me Later',
          buttonNegative: 'Deny',
          buttonPositive: 'Allow',
        },
      );

      const isGranted = granted === PermissionsAndroid.RESULTS.GRANTED;
      console.log(`[Location] Permission ${isGranted ? 'granted' : 'denied'}: ${granted}`);
      return isGranted;
    }

    // iOS: permission is requested by the system when getCurrentPosition is called
    return true;
  } catch (error) {
    console.error('[Location] Permission request error:', error);
    return false;
  }
};

/**
 * Check the current permission status without requesting.
 * @returns {Promise<'granted' | 'denied' | 'never_ask_again'>}
 */
export const checkLocationPermission = async () => {
  try {
    if (Platform.OS === 'android') {
      const hasPermission = await PermissionsAndroid.check(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      );
      return hasPermission ? 'granted' : 'denied';
    }
    return 'granted'; // iOS handled by system
  } catch {
    return 'denied';
  }
};

// ─── Core Location Functions ────────────────────────────────────────────────

/**
 * Get position using a specific config (promisified wrapper).
 * @private
 */
const getPositionWithConfig = (config) => {
  return new Promise((resolve, reject) => {
    Geolocation.getCurrentPosition(
      (position) => resolve(position),
      (error) => reject(error),
      config,
    );
  });
};

/**
 * Get the most accurate current location using device APIs.
 *
 * Strategy (automatic fallback chain):
 *  1. High accuracy (GPS + WiFi + cellular fusion) — best for delivery apps
 *  2. Low accuracy (WiFi + cellular only) — faster, less precise
 *  3. Last known cached location — instant, may be stale
 *
 * @returns {Promise<{ lat: number, lng: number, accuracy: number, provider: string }>}
 * @throws {Error} If all methods fail and no cached location exists
 */
export const getCurrentAccurateLocation = async () => {
  // ── Step 1: Try high accuracy (GPS + WiFi + cellular) ──
  try {
    console.log('[Location] Attempting high-accuracy location (GPS + WiFi + cellular)...');
    const position = await getPositionWithConfig(LOCATION_CONFIG.HIGH_ACCURACY);
    const { latitude, longitude, accuracy } = position.coords;

    console.log(`[Location] High-accuracy success: ${latitude}, ${longitude} (±${Math.round(accuracy)}m)`);
    updateLastKnownLocation(latitude, longitude, accuracy);

    return {
      lat: latitude,
      lng: longitude,
      accuracy,
      provider: 'high_accuracy',
      timestamp: position.timestamp,
    };
  } catch (highAccError) {
    console.warn('[Location] High-accuracy failed:', highAccError.message, '→ trying low accuracy');
  }

  // ── Step 2: Fallback to low accuracy (WiFi + cellular) ──
  try {
    console.log('[Location] Attempting low-accuracy location (WiFi + cellular)...');
    const position = await getPositionWithConfig(LOCATION_CONFIG.LOW_ACCURACY);
    const { latitude, longitude, accuracy } = position.coords;

    console.log(`[Location] Low-accuracy success: ${latitude}, ${longitude} (±${Math.round(accuracy)}m)`);
    updateLastKnownLocation(latitude, longitude, accuracy);

    return {
      lat: latitude,
      lng: longitude,
      accuracy,
      provider: 'low_accuracy',
      timestamp: position.timestamp,
    };
  } catch (lowAccError) {
    console.warn('[Location] Low-accuracy failed:', lowAccError.message, '→ trying last known');
  }

  // ── Step 3: Fallback to last known / cached location ──
  try {
    console.log('[Location] Attempting last-resort cached location...');
    const position = await getPositionWithConfig(LOCATION_CONFIG.LAST_RESORT);
    const { latitude, longitude, accuracy } = position.coords;

    console.log(`[Location] Last-resort success: ${latitude}, ${longitude} (±${Math.round(accuracy)}m)`);
    updateLastKnownLocation(latitude, longitude, accuracy);

    return {
      lat: latitude,
      lng: longitude,
      accuracy,
      provider: 'last_resort',
      timestamp: position.timestamp,
    };
  } catch (lastResortError) {
    console.warn('[Location] Last-resort failed:', lastResortError.message);
  }

  // ── Step 4: Return in-memory cached location if available ──
  const cached = getLastKnownLocation(300000); // Accept up to 5 minutes old
  if (cached) {
    console.log(`[Location] Using in-memory cached location: ${cached.lat}, ${cached.lng}`);
    return {
      ...cached,
      provider: 'memory_cache',
      timestamp: lastLocationTimestamp,
    };
  }

  // ── All methods exhausted ──
  throw new Error('LOCATION_UNAVAILABLE: Unable to get location from any provider');
};

/**
 * Parse geolocation error codes into human-readable messages.
 * @param {Error} error - Geolocation error object
 * @returns {{ code: number, message: string, userMessage: string }}
 */
export const parseLocationError = (error) => {
  const code = error?.code ?? -1;

  switch (code) {
    case 1:
      return {
        code,
        message: 'PERMISSION_DENIED',
        userMessage: 'Location permission denied. Please enable location in device settings.',
      };
    case 2:
      return {
        code,
        message: 'POSITION_UNAVAILABLE',
        userMessage: 'Your location is unavailable. Please check that GPS is enabled.',
      };
    case 3:
      return {
        code,
        message: 'TIMEOUT',
        userMessage: 'Location request timed out. Please move to an open area and try again.',
      };
    default:
      return {
        code,
        message: error?.message || 'UNKNOWN_ERROR',
        userMessage: 'Unable to get your location. Please try again.',
      };
  }
};

// ─── Debounced Location (for map movement) ──────────────────────────────────

/**
 * Creates a debounced location fetcher.
 * Prevents rapid-fire location requests when user is dragging a map.
 *
 * @param {number} delayMs - Debounce delay (default: 500ms)
 * @returns {Function} Debounced getCurrentAccurateLocation
 */
export const createDebouncedLocation = (delayMs = 500) => {
  let timeoutId = null;
  let rejectPrevious = null;

  return () => {
    return new Promise((resolve, reject) => {
      if (timeoutId) clearTimeout(timeoutId);
      if (rejectPrevious) {
        rejectPrevious({ cancelled: true, message: 'Superseded by new request' });
      }

      rejectPrevious = reject;

      timeoutId = setTimeout(async () => {
        rejectPrevious = null;
        try {
          const result = await getCurrentAccurateLocation();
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
  getCurrentAccurateLocation,
  requestLocationPermission,
  checkLocationPermission,
  getLastKnownLocation,
  clearLocationCache,
  parseLocationError,
  createDebouncedLocation,
};
