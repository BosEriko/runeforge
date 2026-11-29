"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { GithubAuthProvider, onAuthStateChanged, signInWithPopup, signOut, type User } from "firebase/auth";
import { syncProfile } from "@/app/actions";
import { clientAuth, isFirebaseConfigured } from "@/lib/firebase-client";

interface AuthState {
  user: User | null;
  loading: boolean;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(isFirebaseConfigured);

  useEffect(() => {
    if (!isFirebaseConfigured) return;
    return onAuthStateChanged(clientAuth(), (next) => {
      setUser(next);
      setLoading(false);
    });
  }, []);

  async function handleSignIn() {
    if (!isFirebaseConfigured) {
      alert("Firebase is not configured.");
      return;
    }
    const auth = clientAuth();
    const result = await signInWithPopup(auth, new GithubAuthProvider());
    const accessToken = GithubAuthProvider.credentialFromResult(result)?.accessToken;
    if (!accessToken) throw new Error("GitHub did not return an access token.");

    const synced = await syncProfile(await result.user.getIdToken(), accessToken);
    if (!synced.ok) {
      await signOut(auth);
      alert(synced.error);
    }
  }

  async function handleSignOut() {
    if (isFirebaseConfigured) await signOut(clientAuth());
  }

  return (
    <AuthContext.Provider value={{ user, loading, signIn: handleSignIn, signOut: handleSignOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
