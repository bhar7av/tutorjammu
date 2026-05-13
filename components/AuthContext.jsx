"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth, getUserProfile, saveUserProfile } from "@/lib/firebase";

const AuthContext = createContext({
  user: null,
  userProfile: null,
  loading: true,
  isBlocked: false,
});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(!!auth);
  const [isBlocked, setIsBlocked] = useState(false);

  useEffect(() => {
    // If Firebase isn't configured, skip auth listening
    if (!auth) return;

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          let profile = await getUserProfile(firebaseUser.uid);
          
          // Auto-create a default student profile if the user exists in Auth but not Firestore
          if (!profile) {
            const defaultProfile = {
              name: firebaseUser.displayName || "Student",
              email: firebaseUser.email || "",
              role: "student",
            };
            await saveUserProfile(firebaseUser.uid, defaultProfile);
            profile = { id: firebaseUser.uid, ...defaultProfile };
          }

          // ── Block check ──
          if (profile?.blocked === true) {
            setIsBlocked(true);
            setUser(null);
            setUserProfile(null);
            await signOut(auth);
            setLoading(false);
            return;
          }

          setIsBlocked(false);
          setUser(firebaseUser);
          setUserProfile(profile);
        } catch {
          // Firebase might not be configured — set minimal profile
          setUser(firebaseUser);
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
    <AuthContext.Provider value={{ user, userProfile, loading, refreshProfile, isBlocked }}>
      {isBlocked ? (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
          <div className="max-w-md w-full text-center bg-white rounded-3xl shadow-xl p-10 border border-red-100">
            <div className="text-6xl mb-4">🚫</div>
            <h1 className="text-2xl font-black text-gray-900 mb-2">Account Blocked</h1>
            <p className="text-gray-500 text-sm leading-relaxed">
              Your account has been blocked by the administrator. 
              Please contact <strong>Tutor Nest JK support</strong> if you believe this is a mistake.
            </p>
          </div>
        </div>
      ) : children}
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
