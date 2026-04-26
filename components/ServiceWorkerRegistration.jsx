"use client";

import { useEffect } from "react";

export default function ServiceWorkerRegistration() {
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js")
        .then((registration) => {
          console.log("Tutor Nest: Service Worker registered with scope:", registration.scope);
          // Check for updates periodically
          registration.addEventListener("updatefound", () => {
            const newWorker = registration.installing;
            if (newWorker) {
              console.log("Tutor Nest: New service worker installing...");
              newWorker.addEventListener("statechange", () => {
                if (
                  newWorker.state === "activated" &&
                  navigator.serviceWorker.controller
                ) {
                  // New content available — could show a toast here
                  console.log("Tutor Nest: New content available.");
                }
              });
            }
          });
        })
        .catch((err) => {
          console.error("Tutor Nest: SW registration failed:", err);
        });
    } else {
      console.warn("Tutor Nest: Service workers are not supported in this browser.");
    }
  }, []);

  return null;
}
