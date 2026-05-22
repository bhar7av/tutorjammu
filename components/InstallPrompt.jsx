"use client";

import { useState, useEffect } from "react";
import Image from "next/image";

export default function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isVisible, setIsVisible] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [isFooterVisible, setIsFooterVisible] = useState(false);

  useEffect(() => {
    const initTimer = setTimeout(() => {
      setMounted(true);

      // Detect environment immediately
      const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
      setIsIOS(ios);

      const standalone = window.matchMedia("(display-mode: standalone)").matches || 
                        (window.navigator && window.navigator.standalone);
      setIsStandalone(standalone);

      // Also check if we missed the event before this effect ran
      // Some browsers might have already fired it
      if (window.deferredPrompt) {
        setDeferredPrompt(window.deferredPrompt);
      }
    }, 0);

    const handleBeforeInstallPrompt = (e) => {
      console.log("Tutor Nest JK: beforeinstallprompt event fired");
      e.preventDefault();
      setDeferredPrompt(e);
    };

    const handleManualTrigger = () => {
      console.log("Tutor Nest JK: Manual PWA trigger received");
      setIsVisible(true);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("pwa-trigger-install", handleManualTrigger);

    return () => {
      clearTimeout(initTimer);
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("pwa-trigger-install", handleManualTrigger);
    };
  }, []);

  useEffect(() => {
    if (typeof document === "undefined" || !("IntersectionObserver" in window)) return;

    const footer = document.querySelector("footer");
    if (!footer) return;

    const observer = new IntersectionObserver(
      ([entry]) => setIsFooterVisible(entry.isIntersecting),
      { threshold: 0.1 }
    );

    observer.observe(footer);
    return () => observer.disconnect();
  }, []);

  const handleInstallClick = async () => {
    if (isIOS) return;
    if (!deferredPrompt) {
      console.log("Tutor Nest JK: No deferredPrompt available");
      alert("Installation is currently unavailable. Please use your browser's menu to 'Install' or 'Add to Home Screen'.");
      return;
    }
    
    try {
      console.log("Tutor Nest JK: Triggering install prompt");
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      console.log("Tutor Nest JK: Install outcome:", outcome);
      setDeferredPrompt(null);
      setIsVisible(false);
    } catch (err) {
      console.error("Tutor Nest JK: Installation failed:", err);
    }
  };

  const handleDismiss = () => {
    setIsVisible(false);
  };

  if (!mounted) return null;
  // If already standalone, we don't show the FAB or prompts, 
  // but we still want to keep the component mounted for future triggers (if any)
  if (isStandalone && !isVisible) return null;

  return (
    <>
      {/* Main Install Prompt */}
      {isVisible && (
        <div className="fixed inset-0 z-[110] flex items-end justify-center sm:items-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-300">
          <div 
            className="bg-white rounded-t-[2.5rem] sm:rounded-[2.5rem] shadow-2xl border border-gray-100 overflow-hidden w-full max-w-[420px] animate-in slide-in-from-bottom-full sm:slide-in-from-bottom-10 duration-500"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Mobile Drag Indicator */}
            <div className="sm:hidden flex justify-center pt-3 pb-1">
              <div className="w-12 h-1.5 bg-gray-200 rounded-full" />
            </div>

            <div className="bg-gradient-to-br from-primary to-primary-dark p-6 sm:p-8 text-white relative">
              <button 
                onClick={handleDismiss}
                className="absolute top-4 right-4 p-2 hover:bg-white/10 rounded-full transition-colors z-20"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>

              <div className="flex items-center gap-5 relative z-10">
                <div className="relative w-16 h-16 overflow-hidden rounded-2xl border border-white/30 shadow-inner shrink-0">
                  <Image src="/logo.png" alt="Tutor Nest JK Logo" fill sizes="64px" className="object-contain" priority />
                </div>
                <div>
                  <h3 className="text-2xl font-extrabold leading-tight">
                    {isIOS ? "Add to Home" : "Install App"}
                  </h3>
                  <p className="text-white/80 text-sm font-medium mt-1">Get the full Tutor Nest JK experience</p>
                </div>
              </div>
            </div>
            
            <div className="p-6 sm:p-8 bg-white">
              {isIOS ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-4 p-4 rounded-2xl bg-indigo-50/50 border border-indigo-100">
                    <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm shrink-0">
                      <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                      </svg>
                    </div>
                    <p className="text-sm text-gray-700">
                      Tap the <span className="font-bold text-primary">Share</span> button in Safari.
                    </p>
                  </div>
                  <div className="flex items-center gap-4 p-4 rounded-2xl bg-indigo-50/50 border border-indigo-100">
                    <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm shrink-0">
                      <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                    </div>
                    <p className="text-sm text-gray-700">
                      Scroll down and tap <span className="font-bold text-primary">Add to Home Screen</span>.
                    </p>
                  </div>
                  <button
                    onClick={handleDismiss}
                    className="w-full bg-primary text-white font-bold py-4 rounded-2xl shadow-lg mt-4"
                  >
                    Got it
                  </button>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-4 mb-8">
                    <div className="flex flex-col items-center text-center p-3 rounded-2xl bg-indigo-50/50">
                      <div className="w-10 h-10 rounded-full bg-indigo-100 text-primary flex items-center justify-center mb-2">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                      </div>
                      <span className="text-xs font-bold text-gray-700">Faster Load</span>
                    </div>
                    <div className="flex flex-col items-center text-center p-3 rounded-2xl bg-green-50/50">
                      <div className="w-10 h-10 rounded-full bg-green-100 text-green-600 flex items-center justify-center mb-2">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                      </div>
                      <span className="text-xs font-bold text-gray-700">Offline Use</span>
                    </div>
                  </div>
                  
                  <div className="flex flex-col gap-3">
                    <button
                      onClick={handleInstallClick}
                      className="w-full bg-primary text-white font-bold py-4 rounded-2xl shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/35 transition-all duration-300 text-lg"
                    >
                      Install Now
                    </button>
                    <button
                      onClick={handleDismiss}
                      className="w-full py-3 text-gray-400 font-bold hover:text-gray-600 transition-colors text-sm"
                    >
                      Not now, keep using browser
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Floating Download Button (FAB) */}
      {!isStandalone && !isFooterVisible && (
        <div className="fixed bottom-20 right-6 sm:bottom-8 sm:right-8 z-[100] group pointer-events-auto">
          <button
            onClick={() => setIsVisible(true)}
            className="relative flex items-center h-14 w-14 sm:h-16 sm:w-16 bg-primary text-white rounded-full shadow-[0_10px_40px_rgba(37,99,235,0.5)] transition-all duration-500 ease-out overflow-hidden border-2 border-white/20 active:scale-95 group-hover:w-[220px]"
          >
            {/* Icon Container (Always Centered in the circle) */}
            <div className="absolute left-0 top-0 w-14 h-14 sm:w-16 sm:h-16 flex items-center justify-center shrink-0">
              <svg className="w-6 h-6 sm:w-7 sm:h-7 animate-bounce-slow" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
            </div>
            
            {/* Text (Visible on hover) */}
            <span className="pl-[60px] sm:pl-[70px] pr-6 font-bold text-base sm:text-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-100 whitespace-nowrap">
              Download App
            </span>
          </button>
        </div>
      )}
    </>
  );
}
