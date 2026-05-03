"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth, getUserProfile, saveUserProfile } from "@/lib/firebase";

const AuthContext = createContext({
  user: null,
  userProfile: null,
  loading: true,
});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(!!auth);

  useEffect(() => {
    // If Firebase isn't configured, skip auth listening
    if (!auth) return;

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        try {
          let profile = await getUserProfile(firebaseUser.uid);
          
          // Auto-create a default student profile if the user exists in Auth but not Firestore
          // This handles edge cases where users drop off during the Google Signup role selection
          if (!profile) {
            const defaultProfile = {
              name: firebaseUser.displayName || "Student",
              email: firebaseUser.email || "",
              role: "student",
            };
            await saveUserProfile(firebaseUser.uid, defaultProfile);
            profile = { id: firebaseUser.uid, ...defaultProfile };
          }
          
          setUserProfile(profile);
        } catch {
          // Firebase might not be configured — set minimal profile
          setUserProfile({
            name: firebaseUser.displayName || firebaseUser.email,
            email: firebaseUser.email,
            role: "student",
          });
        }
      } else {
        setUser(null);
        setUserProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Helper to refresh profile after updates
  const refreshProfile = async () => {
    if (user) {
      try {
        const profile = await getUserProfile(user.uid);
        setUserProfile(profile);
      } catch {
        // ignore
      }
    }
  };

  return (
    <AuthContext.Provider value={{ user, userProfile, loading, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
