"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/components/AuthContext";

export default function NotificationManager() {
  const { user } = useAuth();
  const [permission, setPermission] = useState("default");
  const [showPrompt, setShowPrompt] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined" && "Notification" in window) {
      const permissionTimer = setTimeout(() => setPermission(Notification.permission), 0);

      // Show prompt if permission is default and user is logged in
      if (Notification.permission === "default" && user) {
        const timer = setTimeout(() => setShowPrompt(true), 5000); // Wait 5s before showing
        return () => {
          clearTimeout(permissionTimer);
          clearTimeout(timer);
        };
      }
      return () => clearTimeout(permissionTimer);
    }
  }, [user]);

  const requestPermission = async () => {
    if (!("Notification" in window)) return;
    
    try {
      const result = await Notification.requestPermission();
      setPermission(result);
      setShowPrompt(false);
      
      if (result === "granted") {
        // In a real app, you would also subscribe to Push here
        console.log("Notification permission granted!");
        new Notification("Tutor Nest JK", {
          body: "Great! You'll now receive updates about new leads and tutors.",
          icon: "/icon-192.png"
        });
      }
    } catch (err) {
      console.error("Error requesting notification permission:", err);
    }
  };

  if (!showPrompt || permission === "granted" || permission === "denied") return null;

  return (
    <div className="fixed top-24 right-6 z-[100] w-full max-w-[calc(100%-3rem)] sm:max-w-md animate-in slide-in-from-top-10 duration-500">
      <div className="bg-white/80 backdrop-blur-2xl rounded-[2rem] shadow-[0_20px_50px_rgba(0,0,0,0.15)] border border-white p-6 flex flex-col gap-5 ring-1 ring-black/[0.03]">
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-primary flex items-center justify-center shrink-0">
            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
          </div>
          <div>
            <h4 className="text-xl font-black text-gray-900 tracking-tight">Stay Updated</h4>
            <p className="text-sm text-gray-600 mt-1 leading-relaxed font-medium">
              Get instant alerts for new student leads and tutor inquiries in your area.
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <button
            onClick={requestPermission}
            className="flex-[2] py-4 bg-primary text-white text-sm font-bold rounded-2xl shadow-xl hover:shadow-primary/20 hover:-translate-y-0.5 transition-all active:scale-95"
          >
            Enable Notifications
          </button>
          <button
            onClick={() => setShowPrompt(false)}
            className="flex-1 py-4 bg-gray-100 text-gray-500 text-sm font-bold rounded-2xl hover:bg-gray-200 transition-all"
          >
            Later
          </button>
        </div>
      </div>
    </div>
  );
}
