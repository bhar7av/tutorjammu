import React, { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth, getUserProfile, signOut, ADMIN_EMAILS } from "../lib/firebase";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isBlocked, setIsBlocked] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const p = await getUserProfile(firebaseUser.uid);
          if (p?.blocked) {
            setIsBlocked(true);
            setUser(null);
            setProfile(null);
            await signOut();
          } else {
            setIsBlocked(false);
            setUser(firebaseUser);
            setProfile(p);
          }
        } catch {
          setUser(firebaseUser);
        }
      } else {
        setUser(null);
        setProfile(null);
      }
      setLoading(false);
    });
    return unsub;
  }, []);

  const refreshProfile = async () => {
    if (user) {
      const p = await getUserProfile(user.uid);
      setProfile(p);
    }
  };

  const isAdmin = user && ADMIN_EMAILS.includes(user.email);

  return (
    <AuthContext.Provider value={{ user, profile, loading, isBlocked, isAdmin, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
