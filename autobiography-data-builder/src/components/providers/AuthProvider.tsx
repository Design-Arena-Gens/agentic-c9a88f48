'use client';

import { ReactNode, createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  User,
  UserCredential,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  Auth,
} from 'firebase/auth';
import { toast } from 'react-hot-toast';
import { getFirebaseAuth, getGoogleAuthProvider } from '@/lib/firebase';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  signUp: (email: string, password: string, displayName?: string) => Promise<UserCredential>;
  signIn: (email: string, password: string) => Promise<UserCredential>;
  signInWithGoogle: () => Promise<UserCredential>;
  completeProfile: (displayName: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [authInstance, setAuthInstance] = useState<Auth | null>(null);

  useEffect(() => {
    const instance = getFirebaseAuth();
    if (!instance) {
      setLoading(false);
      toast.error('Firebase is not configured. Please add your Firebase environment variables.');
      return;
    }
    setAuthInstance(instance);
    const unsub = onAuthStateChanged(instance, (firebaseUser) => {
      setUser(firebaseUser);
      setLoading(false);
    });

    return () => unsub();
  }, []);

  const value = useMemo<AuthContextValue>(() => {
    const ensureAuth = () => {
      if (!authInstance) {
        throw new Error('Firebase auth is not initialized.');
      }
      return authInstance;
    };

    return {
      user,
      loading,
      async signUp(email, password, displayName) {
        const auth = ensureAuth();
        const credential = await createUserWithEmailAndPassword(auth, email, password);
        if (displayName) {
          await updateProfile(credential.user, { displayName });
        }
        toast.success('Account created successfully');
        return credential;
      },
      async signIn(email, password) {
        const auth = ensureAuth();
        const credential = await signInWithEmailAndPassword(auth, email, password);
        toast.success('Signed in successfully');
        return credential;
      },
      async signInWithGoogle() {
        const auth = ensureAuth();
        const provider = getGoogleAuthProvider();
        const credential = await signInWithPopup(auth, provider);
        toast.success('Signed in with Google');
        return credential;
      },
      async completeProfile(displayName: string) {
        const auth = ensureAuth();
        if (!auth.currentUser) return;
        await updateProfile(auth.currentUser, { displayName });
        toast.success('Profile updated');
      },
      async logout() {
        const auth = ensureAuth();
        await signOut(auth);
        toast.success('Signed out');
      },
    };
  }, [authInstance, loading, user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
