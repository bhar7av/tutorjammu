"use client";

import { useState, useEffect } from "react";
import Image from "next/image";

export default function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isVisible, setIsVisible] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);

  useEffect(() => {
    // Detect iOS
    const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
    setIsIOS(ios);

    // Detect if already installed
    const standalone = window.matchMedia('(display-mode: standalone)').matches || (window.navigator && window.navigator.standalone);
    setIsStandalone(standalone);

    const handleBeforeInstallPrompt = (e) => {
      console.log("Tutor Nest: beforeinstallprompt event fired");
      e.preventDefault();
      setDeferredPrompt(e);
      
      // Check if user has dismissed it recently (reduced to 1 day for testing)
      const lastDismissed = localStorage.getItem("pwa_install_dismissed_at");
      const oneDayInMs = 24 * 60 * 60 * 1000;
      
      if (!lastDismissed || (Date.now() - parseInt(lastDismissed)) > oneDayInMs) {
        // Show faster
        const delay = window.innerWidth < 768 ? 3000 : 2000;
        setTimeout(() => {
          setIsVisible(true);
        }, delay);
      }
    };

    // For iOS, we show the prompt regardless if not already installed (since there is no event)
    if (ios && !standalone) {
      const lastDismissed = localStorage.getItem("pwa_install_dismissed_at");
      const oneDayInMs = 24 * 60 * 60 * 1000;
      if (!lastDismissed || (Date.now() - parseInt(lastDismissed)) > oneDayInMs) {
        setTimeout(() => setIsVisible(true), 4000);
      }
    }

    if (window.location.search.includes("test_pwa=true") || window.location.search.includes("debug_pwa=true")) {
      console.log("Tutor Nest: Debug mode enabled");
      setTimeout(() => setIsVisible(true), 1000);
    }

    const handleManualTrigger = () => {
      console.log("Tutor Nest: Manual PWA trigger received");
      setIsVisible(true);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("pwa-trigger-install", handleManualTrigger);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("pwa-trigger-install", handleManualTrigger);
    };
  }, []);

  const handleInstallClick = async () => {
    if (isIOS) {
      // iOS doesn't support the automatic prompt, we just show instructions (the UI already handles this)
      return;
    }
    if (!deferredPrompt) {
      console.error("Tutor Nest: No deferred prompt available");
      return;
    }
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    console.log(`Tutor Nest: User ${outcome} the install prompt`);
    setDeferredPrompt(null);
    setIsVisible(false);
  };

  const handleDismiss = () => {
    setIsVisible(false);
    localStorage.setItem("pwa_install_dismissed_at", Date.now().toString());
  };

  if (isStandalone) return null;

  return (
    <>
      {/* Main Install Prompt */}
      {isVisible && (
        <div className="fixed inset-x-0 bottom-0 md:inset-x-auto md:bottom-8 md:right-8 z-[100] p-4 md:p-0 animate-in slide-in-from-bottom-full md:slide-in-from-bottom-10 duration-500">
          <div className="bg-white rounded-t-[2.5rem] md:rounded-[2.5rem] shadow-[0_-20px_50px_rgba(0,0,0,0.1),0_20px_50px_rgba(0,0,0,0.15)] border border-gray-100 overflow-hidden w-full md:w-[420px]">
            
            {/* Mobile Drag Indicator */}
            <div className="md:hidden flex justify-center pt-3 pb-1">
              <div className="w-12 h-1.5 bg-gray-200 rounded-full" />
            </div>

            <div className="bg-gradient-to-br from-primary to-primary-dark p-6 md:p-8 text-white relative">
              <button 
                onClick={handleDismiss}
                className="absolute top-4 right-4 p-2 hover:bg-white/10 rounded-full transition-colors z-20"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>

              <div className="absolute top-0 right-0 p-4 opacity-10">
                <svg className="w-24 h-24" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2L1 21h22L12 2zm0 3.45l8.15 14.1H3.85L12 5.45z" />
                </svg>
              </div>
              
              <div className="flex items-center gap-5 relative z-10">
                <div className="relative w-16 h-16 overflow-hidden rounded-2xl border border-white/30 shadow-inner shrink-0">
                  <Image src="/logo.png" alt="Tutor Nest Logo" fill className="object-cover" />
                </div>
                <div>
                  <h3 className="text-2xl font-extrabold leading-tight">
                    {isIOS ? "Add to Home" : "Install App"}
                  </h3>
                  <p className="text-white/80 text-sm font-medium mt-1">Get the full Tutor Nest experience</p>
                </div>
              </div>
            </div>
            
            <div className="p-6 md:p-8 bg-white">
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
                      className="w-full bg-primary text-white font-bold py-4 rounded-2xl shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/35 hover:-translate-y-0.5 transition-all duration-300 text-lg"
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
      {!isVisible && (
        <div className="fixed bottom-6 right-6 md:bottom-8 md:right-8 z-[90] group pointer-events-auto">
          <button
            onClick={() => setIsVisible(true)}
            className="flex items-center justify-start h-14 w-14 bg-primary text-white rounded-full shadow-[0_10px_30px_rgba(37,99,235,0.4)] hover:w-[190px] transition-all duration-500 ease-out overflow-hidden border-2 border-white/20 backdrop-blur-sm group-hover:shadow-primary/50 group-active:scale-95"
          >
            <div className="flex items-center gap-3 px-[14px] whitespace-nowrap">
              <div className="w-6 h-6 flex items-center justify-center shrink-0">
                <svg className="w-6 h-6 animate-bounce-slow" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
              </div>
              <span className="font-bold text-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-100">
                Download App
              </span>
            </div>
          </button>
        </div>
      )}
    </>
  );
}
