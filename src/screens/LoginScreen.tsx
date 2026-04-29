import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { FirebaseAuthTypes } from '@react-native-firebase/auth';
import AuthService from '../services/AuthService';

const PRIMARY = '#22C55E';
const PRIMARY_LIGHT = '#DCFCE7';
const ERROR_RED = '#EF4444';
const RESEND_COOLDOWN_SECONDS = 30;

/* ═══════════════════════════════════════════════════════════════════
 * ANIMATED TRUST BADGE
 * ═══════════════════════════════════════════════════════════════════ */
const AnimatedTrustBadge = ({
  icon,
  label,
  delay,
}: {
  icon: string;
  label: string;
  delay: number;
}) => {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(16)).current;

  useEffect(() => {
    const timer = setTimeout(() => {
      Animated.parallel([
        Animated.timing(opacity, { toValue: 1, duration: 400, useNativeDriver: true }),
        Animated.spring(translateY, { toValue: 0, tension: 80, friction: 8, useNativeDriver: true }),
      ]).start();
    }, delay);
    return () => clearTimeout(timer);
  }, [opacity, translateY, delay]);

  return (
    <Animated.View style={[styles.trustBadge, { opacity, transform: [{ translateY }] }]}>
      <Text style={styles.trustIcon}>{icon}</Text>
      <Text style={styles.trustLabel}>{label}</Text>
    </Animated.View>
  );
};

/* ═══════════════════════════════════════════════════════════════════
 * LOGIN SCREEN
 * ═══════════════════════════════════════════════════════════════════ */
const LoginScreen = ({ navigation }: any) => {
  // ── Form State ──
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phoneFocused, setPhoneFocused] = useState(false);

  // ── Firebase State ──
  const [confirmation, setConfirmation] =
    useState<FirebaseAuthTypes.ConfirmationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ── Resend Cooldown ──
  const [resendTimer, setResendTimer] = useState(0);
  const resendIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // ── Animations ──
  const formOpacity = useRef(new Animated.Value(0)).current;
  const formSlide = useRef(new Animated.Value(20)).current;
  const otpSlideIn = useRef(new Animated.Value(40)).current;
  const otpOpacity = useRef(new Animated.Value(0)).current;
  const errorOpacity = useRef(new Animated.Value(0)).current;

  // Initial form animation
  useEffect(() => {
    Animated.parallel([
      Animated.timing(formOpacity, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.spring(formSlide, { toValue: 0, tension: 60, friction: 10, useNativeDriver: true }),
    ]).start();
  }, [formOpacity, formSlide]);

  // Cleanup interval on unmount
  useEffect(() => {
    return () => {
      if (resendIntervalRef.current) {
        clearInterval(resendIntervalRef.current);
      }
    };
  }, []);

  /* ── Helpers ─────────────────────────────────────────────────── */

  const showError = useCallback(
    (message: string) => {
      setError(message);
      errorOpacity.setValue(0);
      Animated.timing(errorOpacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
    },
    [errorOpacity],
  );

  const clearError = useCallback(() => {
    setError(null);
    errorOpacity.setValue(0);
  }, [errorOpacity]);

  const startResendTimer = useCallback(() => {
    setResendTimer(RESEND_COOLDOWN_SECONDS);
    if (resendIntervalRef.current) {
      clearInterval(resendIntervalRef.current);
    }
    resendIntervalRef.current = setInterval(() => {
      setResendTimer((prev) => {
        if (prev <= 1) {
          if (resendIntervalRef.current) {
            clearInterval(resendIntervalRef.current);
            resendIntervalRef.current = null;
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, []);

  /* ── Send OTP ────────────────────────────────────────────────── */
  const handleSendOTP = useCallback(async () => {
    if (phone.length !== 10) {
      return;
    }

    clearError();
    setLoading(true);

    try {
      const result = await AuthService.sendOTP(phone);
      setConfirmation(result);
      startResendTimer();

      // Animate OTP step in
      Animated.parallel([
        Animated.timing(otpOpacity, { toValue: 1, duration: 300, useNativeDriver: true }),
        Animated.spring(otpSlideIn, {
          toValue: 0,
          tension: 60,
          friction: 10,
          useNativeDriver: true,
        }),
      ]).start();

      setStep('otp');
    } catch (err: any) {
      showError(err.message);
    } finally {
      setLoading(false);
    }
  }, [phone, clearError, startResendTimer, otpOpacity, otpSlideIn, showError]);

  /* ── Verify OTP ──────────────────────────────────────────────── */
  const handleVerifyOTP = useCallback(async () => {
    if (otp.length !== 6 || !confirmation) {
      return;
    }

    clearError();
    setLoading(true);

    try {
      await AuthService.verifyOTP(confirmation, otp);
      // On success, Firebase auth state changes automatically.
      // Navigate to the Location screen.
      navigation.replace('Location');
    } catch (err: any) {
      showError(err.message);
    } finally {
      setLoading(false);
    }
  }, [otp, confirmation, clearError, navigation, showError]);

  /* ── Resend OTP ──────────────────────────────────────────────── */
  const handleResendOTP = useCallback(async () => {
    if (resendTimer > 0 || phone.length !== 10) {
      return;
    }

    clearError();
    setLoading(true);

    try {
      // Pass forceResend=true to bypass the built-in rate limiter
      // and force a new SMS — reuses the existing Play Integrity session
      const result = await AuthService.sendOTP(phone, true);
      setConfirmation(result);
      setOtp('');
      startResendTimer();
    } catch (err: any) {
      showError(err.message);
    } finally {
      setLoading(false);
    }
  }, [resendTimer, phone, clearError, startResendTimer, showError]);

  /* ── Back to Phone Step ──────────────────────────────────────── */
  const handleBackToPhone = useCallback(() => {
    otpSlideIn.setValue(40);
    otpOpacity.setValue(0);
    setStep('phone');
    setOtp('');
    clearError();
    setConfirmation(null);
    if (resendIntervalRef.current) {
      clearInterval(resendIntervalRef.current);
      resendIntervalRef.current = null;
    }
    setResendTimer(0);
  }, [otpSlideIn, otpOpacity, clearError]);

  /* ── Render ──────────────────────────────────────────────────── */
  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Top gradient section */}
        <View style={styles.topGradient}>
          <View style={styles.topSection}>
            <View style={styles.logoCircle}>
              <Image
                source={require('../../assets/kkx.png')}
                style={styles.logo}
                resizeMode="contain"
              />
            </View>
            <Text style={styles.brand}>Kaikari Xpress</Text>
            <View style={styles.deliveryChip}>
              <View style={styles.deliveryDot} />
              <Text style={styles.deliveryText}>Fresh in 10 minutes</Text>
            </View>
          </View>
        </View>

        {/* Form card */}
        <Animated.View
          style={[
            styles.formCard,
            { opacity: formOpacity, transform: [{ translateY: formSlide }] },
          ]}
        >
          {step === 'phone' ? (
            <>
              <Text style={styles.formTitle}>Enter your phone number</Text>
              <Text style={styles.formSub}>We'll send you an OTP to verify</Text>

              <View style={[styles.phoneRow, phoneFocused && styles.phoneRowFocused]}>
                <View style={styles.countryBox}>
                  <Text style={styles.flag}>🇮🇳</Text>
                  <Text style={styles.countryCode}>+91</Text>
                  <Feather name="chevron-down" size={14} color="#6B7280" />
                </View>
                <TextInput
                  style={styles.phoneInput}
                  placeholder="Mobile number"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="phone-pad"
                  maxLength={10}
                  value={phone}
                  onChangeText={(text) => {
                    setPhone(text);
                    if (error) { clearError(); }
                  }}
                  onFocus={() => setPhoneFocused(true)}
                  onBlur={() => setPhoneFocused(false)}
                  autoFocus
                  autoComplete="tel"
                  textContentType="telephoneNumber"
                  importantForAutofill="yes"
                  editable={!loading}
                />
              </View>

              {/* Error message */}
              {error && (
                <Animated.View style={[styles.errorRow, { opacity: errorOpacity }]}>
                  <Feather name="alert-circle" size={14} color={ERROR_RED} />
                  <Text style={styles.errorText}>{error}</Text>
                </Animated.View>
              )}

              <TouchableOpacity
                style={[
                  styles.primaryButton,
                  (phone.length !== 10 || loading) && styles.buttonDisabled,
                ]}
                disabled={phone.length !== 10 || loading}
                onPress={handleSendOTP}
                activeOpacity={0.85}
              >
                {loading ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <>
                    <Text style={styles.buttonText}>Get OTP</Text>
                    <Feather name="arrow-right" size={18} color="#fff" />
                  </>
                )}
              </TouchableOpacity>
            </>
          ) : (
            <Animated.View style={{ opacity: otpOpacity, transform: [{ translateY: otpSlideIn }] }}>
              <TouchableOpacity
                style={styles.backRow}
                onPress={handleBackToPhone}
                disabled={loading}
              >
                <Feather name="arrow-left" size={18} color={PRIMARY} />
                <Text style={styles.backText}>+91 {phone}</Text>
              </TouchableOpacity>

              <Text style={styles.formTitle}>Enter OTP</Text>
              <Text style={styles.formSub}>
                A 6-digit code has been sent to +91 {phone}
              </Text>

              <TextInput
                style={styles.otpInput}
                placeholder="6-digit code"
                placeholderTextColor="#9CA3AF"
                keyboardType="number-pad"
                maxLength={6}
                value={otp}
                onChangeText={(text) => {
                  setOtp(text);
                  if (error) { clearError(); }
                }}
                autoFocus
                autoComplete="sms-otp"
                textContentType="oneTimeCode"
                editable={!loading}
              />

              {/* Error message */}
              {error && (
                <Animated.View style={[styles.errorRow, { opacity: errorOpacity }]}>
                  <Feather name="alert-circle" size={14} color={ERROR_RED} />
                  <Text style={styles.errorText}>{error}</Text>
                </Animated.View>
              )}

              <TouchableOpacity
                style={[
                  styles.primaryButton,
                  (otp.length !== 6 || loading) && styles.buttonDisabled,
                ]}
                disabled={otp.length !== 6 || loading}
                onPress={handleVerifyOTP}
                activeOpacity={0.85}
              >
                {loading ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <>
                    <Text style={styles.buttonText}>Verify & Continue</Text>
                    <Feather name="arrow-right" size={18} color="#fff" />
                  </>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.resendRow}
                onPress={handleResendOTP}
                disabled={resendTimer > 0 || loading}
              >
                {resendTimer > 0 ? (
                  <Text style={styles.resendText}>
                    Resend OTP in{' '}
                    <Text style={styles.resendTimerText}>{resendTimer}s</Text>
                  </Text>
                ) : (
                  <>
                    <Text style={styles.resendText}>Didn't receive? </Text>
                    <Text style={styles.resendLink}>Resend OTP</Text>
                  </>
                )}
              </TouchableOpacity>
            </Animated.View>
          )}
        </Animated.View>

        {/* Trust badges with stagger animation */}
        <View style={styles.trustRow}>
          <AnimatedTrustBadge icon="🔒" label="Secure Login" delay={200} />
          <AnimatedTrustBadge icon="⚡" label="10-min Delivery" delay={350} />
          <AnimatedTrustBadge icon="🌿" label="Farm Fresh" delay={500} />
        </View>

        <Text style={styles.termsText}>
          By continuing, you agree to our{' '}
          <Text style={styles.termsLink}>Terms of Service</Text> &{' '}
          <Text style={styles.termsLink}>Privacy Policy</Text>
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

/* ═══════════════════════════════════════════════════════════════════
 * STYLES
 * ═══════════════════════════════════════════════════════════════════ */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 32,
  },
  topGradient: {
    backgroundColor: '#F0FDF4',
    paddingBottom: 24,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    marginBottom: 20,
  },
  topSection: {
    alignItems: 'center',
    paddingTop: 60,
    paddingBottom: 8,
  },
  logoCircle: {
    width: 88,
    height: 88,
    borderRadius: 28,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#BBF7D0',
    marginBottom: 14,
    shadowColor: PRIMARY,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  logo: {
    width: 60,
    height: 60,
  },
  brand: {
    color: '#111827',
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: -0.4,
    marginBottom: 10,
  },
  deliveryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderWidth: 1.5,
    borderColor: '#BBF7D0',
    gap: 6,
  },
  deliveryDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: PRIMARY,
  },
  deliveryText: {
    color: PRIMARY,
    fontSize: 12,
    fontWeight: '700',
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 22,
    marginHorizontal: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  formTitle: {
    color: '#111827',
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 6,
  },
  formSub: {
    color: '#6B7280',
    fontSize: 13,
    marginBottom: 20,
    lineHeight: 18,
  },
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 16,
  },
  backText: {
    color: PRIMARY,
    fontSize: 13,
    fontWeight: '700',
  },
  phoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    borderRadius: 16,
    backgroundColor: '#F9FAFB',
    marginBottom: 16,
    overflow: 'hidden',
  },
  phoneRowFocused: {
    borderColor: PRIMARY,
    backgroundColor: '#FAFFFE',
  },
  countryBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 14,
    borderRightWidth: 1,
    borderRightColor: '#E5E7EB',
  },
  flag: {
    fontSize: 18,
  },
  countryCode: {
    color: '#111827',
    fontSize: 14,
    fontWeight: '700',
  },
  phoneInput: {
    flex: 1,
    fontSize: 16,
    color: '#111827',
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontWeight: '600',
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: PRIMARY,
    borderRadius: 16,
    paddingVertical: 15,
    marginBottom: 8,
    shadowColor: PRIMARY,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonDisabled: {
    opacity: 0.45,
    shadowOpacity: 0,
    elevation: 0,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
  otpInput: {
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    borderRadius: 16,
    backgroundColor: '#F9FAFB',
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 22,
    color: '#111827',
    textAlign: 'center',
    letterSpacing: 10,
    fontWeight: '800',
    marginBottom: 16,
  },
  /* ── Error ── */
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FEF2F2',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  errorText: {
    color: ERROR_RED,
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
  },
  /* ── Resend ── */
  resendRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 8,
  },
  resendText: {
    color: '#6B7280',
    fontSize: 13,
  },
  resendTimerText: {
    color: PRIMARY,
    fontWeight: '800',
  },
  resendLink: {
    color: PRIMARY,
    fontSize: 13,
    fontWeight: '700',
  },
  /* ── Trust Badges ── */
  trustRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    paddingHorizontal: 20,
  },
  trustBadge: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 12,
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  trustIcon: {
    fontSize: 22,
    marginBottom: 4,
  },
  trustLabel: {
    color: '#374151',
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'center',
  },
  termsText: {
    fontSize: 11,
    color: '#9CA3AF',
    textAlign: 'center',
    lineHeight: 17,
    paddingHorizontal: 20,
  },
  termsLink: {
    color: PRIMARY,
    fontWeight: '700',
  },
});

export default LoginScreen;
