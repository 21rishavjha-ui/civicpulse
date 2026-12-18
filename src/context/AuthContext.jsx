import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db, googleProvider } from '../lib/firebase';

const AuthContext = createContext(null);

async function ensureUserDocument(firebaseUser, overrides = {}) {
  const userRef = doc(db, 'users', firebaseUser.uid);
  const snap = await getDoc(userRef);

  if (snap.exists()) {
    return snap.data();
  }

  const defaultProfile = {
    name: overrides.name || firebaseUser.displayName || 'Citizen',
    email: firebaseUser.email || '',
    role: 'citizen',
    createdAt: serverTimestamp(),
  };

  await setDoc(userRef, defaultProfile);
  return defaultProfile;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        setUser(null);
        setProfile(null);
        setLoading(false);
        return;
      }

      setUser(firebaseUser);
      try {
        const userData = await ensureUserDocument(firebaseUser);
        setProfile(userData);
      } catch (err) {
        console.error('Failed to load user profile from Firestore:', err);
        setProfile({
          name: firebaseUser.displayName || 'Citizen',
          email: firebaseUser.email || '',
          role: 'citizen',
        });
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const registerWithEmail = async (email, password, name = '') => {
    const trimmedName = name.trim() || 'Citizen';
    const credential = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(credential.user, { displayName: trimmedName });
    const userData = await ensureUserDocument(credential.user, {
      name: trimmedName,
    });
    setProfile(userData);
    return credential.user;
  };

  const loginWithEmail = (email, password) => {
    return signInWithEmailAndPassword(auth, email, password);
  };

  const loginWithGoogle = async () => {
    const credential = await signInWithPopup(auth, googleProvider);
    const userData = await ensureUserDocument(credential.user);
    setProfile(userData);
    return credential.user;
  };

  const logout = () => signOut(auth);

  const role = profile?.role === 'admin' ? 'admin' : 'citizen';

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        role,
        isAdmin: role === 'admin',
        loading,
        registerWithEmail,
        loginWithEmail,
        loginWithGoogle,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
