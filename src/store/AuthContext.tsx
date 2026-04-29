// store/AuthContext.tsx
// Global authentication state via Firebase onAuthStateChanged

import React, { createContext, useContext, useEffect, useState } from 'react';
import { FirebaseAuthTypes } from '@react-native-firebase/auth';
import AuthService from '../services/AuthService';

/* ── Types ───────────────────────────────────────────────────────── */
interface AuthContextValue {
  /** The currently signed-in Firebase user, or null */
  user: FirebaseAuthTypes.User | null;
  /** True while the initial auth state is being resolved */
  isLoading: boolean;
  /** Convenience boolean — true when user is signed in */
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  isLoading: true,
  isAuthenticated: false,
});

/* ── Provider ────────────────────────────────────────────────────── */
export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<FirebaseAuthTypes.User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Subscribe to Firebase auth state changes.
    // This fires immediately with the current user (or null),
    // so we use it to resolve the initial loading state.
    const unsubscribe = AuthService.onAuthStateChanged((firebaseUser) => {
      setUser(firebaseUser);
      setIsLoading(false);
    });

    return unsubscribe;
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

/* ── Hook ────────────────────────────────────────────────────────── */
export const useAuth = (): AuthContextValue => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
