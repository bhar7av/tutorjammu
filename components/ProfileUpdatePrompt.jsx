"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/components/AuthContext";
import { getTutorByUserId } from "@/lib/firebase";
import Link from "next/link";

export default function ProfileUpdatePrompt() {
  const { user, userProfile } = useAuth();
  const [isVisible, setIsVisible] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  useEffect(() => {
    // Only check if logged in as a tutor and not dismissed in this session
    if (user?.uid && userProfile?.role === "tutor" && !isDismissed) {
      const checkProfile = async () => {
        try {
          const tutor = await getTutorByUserId(user.uid);
          if (tutor) {
            // Show prompt if category or mode is missing
            if (!tutor.category || !tutor.mode) {
              setIsVisible(true);
            }
          }
        } catch (err) {
          console.error("Error checking tutor profile:", err);
        }
      };
      checkProfile();
    }
  }, [user, userProfile, isDismissed]);

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-6 left-6 z-[60] w-full max-w-[calc(100%-3rem)] sm:max-w-md animate-in slide-in-from-bottom-10 duration-500">
      <div className="bg-white/80 backdrop-blur-2xl rounded-[2rem] shadow-[0_20px_50px_rgba(0,0,0,0.1)] border border-white p-6 relative overflow-hidden group ring-1 ring-black/[0.03]">
        {/* Animated gradient border glow */}
        <div className="absolute inset-0 bg-gradient-to-br from-orange-500/10 to-transparent opacity-50" />
        
        <div className="relative z-10">
          <div className="flex items-start gap-4 mb-5">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-orange-400 to-orange-600 text-white flex items-center justify-center shrink-0 shadow-lg shadow-orange-200">
              <svg className="w-7 h-7 animate-bounce-subtle" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <h4 className="text-xl font-black text-gray-900 tracking-tight">Complete Profile</h4>
              <p className="text-sm text-gray-600 mt-1 leading-relaxed font-medium">
                Unlock new features! Add your <strong>Teaching Mode</strong> and <strong>Category</strong> to get better visibility.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/become-tutor"
              onClick={() => setIsVisible(false)}
              className="flex-[2] py-4 bg-gray-900 text-white text-center text-sm font-bold rounded-2xl shadow-xl hover:bg-black transition-all active:scale-95 flex items-center justify-center gap-2"
            >
              Update Now
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
            </Link>
            <button
              onClick={() => {
                setIsVisible(false);
                setIsDismissed(true);
              }}
              className="flex-1 py-4 bg-gray-100 text-gray-500 text-sm font-bold rounded-2xl hover:bg-gray-200 transition-all"
            >
              Later
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
