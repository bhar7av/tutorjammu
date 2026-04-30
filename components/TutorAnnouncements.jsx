"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/components/AuthContext";
import { getAnnouncements } from "@/lib/firebase";

export default function TutorAnnouncements() {
  const { user, userProfile, loading: authLoading } = useAuth();
  const [announcements, setAnnouncements] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (!user || authLoading) return;

    const fetchAnnouncements = async () => {
      try {
        const allAnnouncements = await getAnnouncements();
        
        // Get dismissed IDs from localStorage
        const dismissedStr = localStorage.getItem("dismissedAnnouncements") || "[]";
        let dismissedIds = [];
        try {
          dismissedIds = JSON.parse(dismissedStr);
        } catch (e) {
          dismissedIds = [];
        }

        const role = userProfile?.role || "student";

        // Filter out dismissed, inactive, or wrongly targeted ones
        const activeAndUnseen = allAnnouncements.filter(a => {
          const isUnseen = !dismissedIds.includes(a.id);
          const isActive = a.active;
          
          // Determine if this announcement is for this user
          let isForMe = false;
          if (a.target === "all") {
            isForMe = true;
          } else if (a.target === "students") {
            isForMe = role === "student";
          } else if (a.target === "tutors" || !a.target) {
            // Legacy announcements (no target) are treated as tutor-only
            isForMe = role === "tutor";
          }
          
          return isActive && isUnseen && isForMe;
        });

        setAnnouncements(activeAndUnseen);
      } catch (err) {
        console.error("Failed to load announcements:", err);
      } finally {
        setIsLoaded(true);
      }
    };

    fetchAnnouncements();
  }, [user, userProfile, authLoading]);

  if (!user || !isLoaded || announcements.length === 0 || currentIndex >= announcements.length) {
    return null;
  }

  const currentAnnouncement = announcements[currentIndex];

  const handleDismiss = () => {
    // Add to localStorage
    const dismissedStr = localStorage.getItem("dismissedAnnouncements") || "[]";
    let dismissedIds = [];
    try {
      dismissedIds = JSON.parse(dismissedStr);
    } catch (e) {
      dismissedIds = [];
    }
    
    dismissedIds.push(currentAnnouncement.id);
    localStorage.setItem("dismissedAnnouncements", JSON.stringify(dismissedIds));

    // Move to next announcement
    setCurrentIndex(prev => prev + 1);
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-300 border border-white">
        <div className="bg-blue-600 p-6 flex items-start gap-4 text-white">
          <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center shrink-0">
            <span className="text-2xl">📢</span>
          </div>
          <div>
            <div className="text-blue-100 text-[10px] font-black uppercase tracking-widest mb-1">
              Admin Announcement
            </div>
            <h3 className="text-xl font-bold leading-tight">{currentAnnouncement.title}</h3>
          </div>
        </div>
        
        <div className="p-6">
          <p className="text-gray-600 whitespace-pre-wrap leading-relaxed font-medium">
            {currentAnnouncement.message}
          </p>
          
          <div className="flex items-center gap-3 mt-8">
            <button
              onClick={handleDismiss}
              className="flex-1 py-3.5 bg-gray-100 text-gray-500 text-sm font-bold rounded-xl hover:bg-gray-200 transition-all active:scale-95"
            >
              Skip
            </button>
            <button
              onClick={handleDismiss}
              className="flex-[2] py-3.5 bg-blue-600 text-white text-sm font-bold rounded-xl shadow-lg shadow-blue-600/20 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-blue-600/30 transition-all active:scale-95"
            >
              Got it
            </button>
          </div>
          
          {announcements.length - currentIndex > 1 && (
            <div className="text-center mt-4">
              <span className="text-xs font-bold text-gray-400">
                1 of {announcements.length - currentIndex} unseen announcements
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
