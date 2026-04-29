// services/AuthService.ts
// Firebase Phone OTP Authentication Service
// Uses native app verification (Play Integrity / SafetyNet) — NO reCAPTCHA

import auth, { FirebaseAuthTypes } from '@react-native-firebase/auth';

/* ── Error Code → User-Friendly Message Map ──────────────────────── */
const ERROR_MESSAGES: Record<string, string> = {
  'auth/too-many-requests':
    'Too many attempts. Please wait a few minutes and try again.',
  'auth/invalid-verification-code':
    'Invalid OTP. Please check and try again.',
  'auth/code-expired':
    'OTP has expired. Please request a new one.',
  'auth/session-expired':
    'OTP session expired. Please request a new one.',
  'auth/network-request-failed':
    'Network error. Please check your connection.',
  'auth/app-not-authorized':
    'App verification failed. Please ensure SHA-1 is configured in Firebase.',
  'auth/missing-phone-number':
    'Please enter a valid phone number.',
  'auth/invalid-phone-number':
    'Invalid phone number format. Use a valid 10-digit number.',
  'auth/quota-exceeded':
    'SMS quota exceeded. Please try again later.',
  'auth/user-disabled':
    'This account has been disabled. Contact support.',
  'auth/operation-not-allowed':
    'Phone authentication is not enabled. Contact support.',
};

/**
 * Extracts a user-friendly error message from a Firebase error.
 */
function getErrorMessage(error: any): string {
  const code: string = error?.code || '';
  return (
    ERROR_MESSAGES[code] ||
    error?.message ||
    'Something went wrong. Please try again.'
  );
}

/* ── Auth Service ────────────────────────────────────────────────── */
const AuthService = {
  /**
   * Send OTP to the given phone number.
   * Phone must be 10 digits (Indian number) — we prepend +91.
   *
   * @returns ConfirmationResult to be used with verifyOTP
   * @throws  Mapped error with user-friendly message
   */
  async sendOTP(
    phone: string,
    forceResend?: boolean,
  ): Promise<FirebaseAuthTypes.ConfirmationResult> {
    try {
      const fullNumber = `+91${phone}`;
      const confirmation = await auth().signInWithPhoneNumber(
        fullNumber,
        forceResend,
      );
      return confirmation;
    } catch (error: any) {
      throw new Error(getErrorMessage(error));
    }
  },

  /**
   * Verify the OTP code against the confirmation result.
   *
   * @returns UserCredential on success
   * @throws  Mapped error with user-friendly message
   */
  async verifyOTP(
    confirmation: FirebaseAuthTypes.ConfirmationResult,
    code: string,
  ): Promise<FirebaseAuthTypes.UserCredential> {
    try {
      const userCredential = await confirmation.confirm(code);
      if (!userCredential) {
        throw new Error('Verification failed. Please try again.');
      }
      return userCredential;
    } catch (error: any) {
      throw new Error(getErrorMessage(error));
    }
  },

  /**
   * Get the currently signed-in user (null if signed out).
   */
  getCurrentUser(): FirebaseAuthTypes.User | null {
    return auth().currentUser;
  },

  /**
   * Sign the current user out.
   */
  async signOut(): Promise<void> {
    try {
      await auth().signOut();
    } catch (error: any) {
      throw new Error(getErrorMessage(error));
    }
  },

  /**
   * Subscribe to auth state changes.
   * Fires immediately with current state, then on every change.
   *
   * @returns Unsubscribe function
   */
  onAuthStateChanged(
    callback: (user: FirebaseAuthTypes.User | null) => void,
  ): () => void {
    return auth().onAuthStateChanged(callback);
  },
};

export default AuthService;
