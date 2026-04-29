// screens/LocationPermissionScreen.js
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { getAddressFromCoords } from '../services/geocoding';
import {
  getCurrentAccurateLocation,
  requestLocationPermission,
  parseLocationError,
} from '../services/location';

const LocationPermissionScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(false);
  const [statusText, setStatusText] = useState('');

  const handleAllow = () => {
    navigation.replace('MainTabs');
  };

  const getLocationAndAddress = async () => {
    setLoading(true);
    setStatusText('Requesting permission...');

    try {
      // ── Step 1: Request location permission ──
      const hasPermission = await requestLocationPermission();
      if (!hasPermission) {
        Alert.alert(
          'Permission Required',
          'Location permission is required to show nearby stores. Please enable it in your device settings.',
          [{ text: 'OK' }],
        );
        setLoading(false);
        setStatusText('');
        return;
      }

      // ── Step 2: Get accurate location (GPS + WiFi + cellular fusion) ──
      setStatusText('Detecting location...');
      let location;
      try {
        location = await getCurrentAccurateLocation();
        console.log(
          `[LocationScreen] Location obtained via ${location.provider}: ` +
          `${location.lat}, ${location.lng} (±${Math.round(location.accuracy || 0)}m)`,
        );
      } catch (locError) {
        const parsed = parseLocationError(locError);
        console.error('[LocationScreen] Location error:', parsed.message);
        Alert.alert('Location Error', parsed.userMessage);
        setLoading(false);
        setStatusText('');
        return;
      }

      // ── Step 3: Reverse geocode using Google (mandatory) ──
      setStatusText('Fetching address...');
      const addressData = await getAddressFromCoords(location.lat, location.lng);

      if (!addressData) {
        console.error('[LocationScreen] Geocoding returned null — check Google API key');
        Alert.alert(
          'Address Error',
          'Unable to fetch your address. Please check your internet connection and try again.',
        );
        setLoading(false);
        setStatusText('');
        return;
      }

      console.log(`[LocationScreen] Address resolved via ${addressData.provider}:`, addressData.fullAddress);

      // ── Step 4: Navigate with structured address ──
      navigation.navigate('MainTabs', {
        screen: 'Home',
        params: { address: addressData },
      });
    } catch (error) {
      console.error('[LocationScreen] Unexpected error:', error);
      Alert.alert('Error', 'Unable to process location. Please try again.');
      setLoading(false);
      setStatusText('');
    }
  };



  

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={styles.iconCircle}>
          <MaterialIcons
            name="location-on"
            size={48}
            color="#22C55E"
          />
        </View>
        <Text style={styles.title}>Enable Location Services</Text>
        <Text style={styles.subtitle}>
          We need your location to show nearby stores and deliver to your doorstep quickly.
        </Text>

        <View style={styles.benefitBox}>
          <View style={styles.benefitRow}>
            <MaterialIcons name="check-circle" size={20} color="#22C55E" />
            <Text style={styles.benefitText}>Find nearby stores</Text>
          </View>
          <View style={styles.benefitRow}>
            <MaterialIcons name="check-circle" size={20} color="#22C55E" />
            <Text style={styles.benefitText}>Fast delivery tracking</Text>
          </View>
          <View style={styles.benefitRow}>
            <MaterialIcons name="check-circle" size={20} color="#22C55E" />
            <Text style={styles.benefitText}>Better delivery estimates</Text>
          </View>
        </View>
      </View>

      <View style={styles.buttonGroup}>
        <TouchableOpacity
          style={[styles.primaryButton, loading && styles.primaryButtonDisabled]}
          onPress={getLocationAndAddress}
          disabled={loading}
        >
          {loading ? (
            <>
              <ActivityIndicator color="#ffffff" size="small" />
              <Text style={styles.primaryText}>{statusText || 'Getting Location...'}</Text>
            </>
          ) : (
            <Text style={styles.primaryText}>Allow Location Access</Text>
          )}
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={handleAllow}
          disabled={loading}
        >
          <Text style={styles.secondaryText}>Maybe Later</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
  

};


export default LocationPermissionScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 40,
  },
  content: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  iconCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#ECFDF3',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 12,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 20,
  },
  benefitBox: {
    backgroundColor: '#F0FDF4',
    borderRadius: 12,
    padding: 16,
    width: '100%',
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  benefitText: {
    fontSize: 14,
    color: '#1F2937',
    marginLeft: 12,
    fontWeight: '500',
  },
  buttonGroup: {
    gap: 12,
  },
  primaryButton: {
    backgroundColor: '#22C55E',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  primaryButtonDisabled: {
    backgroundColor: '#9CA3AF',
    opacity: 0.7,
  },
  primaryText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryButton: {
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  secondaryText: {
    color: '#4B5563',
    fontSize: 16,
    fontWeight: '500',
  },
});
