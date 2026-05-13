"use client";

import { useEffect, useState } from "react";
import UpdatePrompt from "./UpdatePrompt";
import { useAuth } from "./AuthContext";

export default function ServiceWorkerRegistration() {
  const [waitingWorker, setWaitingWorker] = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js")
        .then((registration) => {
          console.log("Tutor Nest JK: Service Worker registered");

          // Check if there is already a waiting worker
          if (registration.waiting) {
            setWaitingWorker(registration.waiting);
          }

          registration.addEventListener("updatefound", () => {
            const newWorker = registration.installing;
            if (newWorker) {
              newWorker.addEventListener("statechange", () => {
                if (newWorker.state === "installed" && navigator.serviceWorker.controller) {
                  setWaitingWorker(newWorker);
                }
              });
            }
          });
        })
        .catch((err) => {
          console.error("Tutor Nest JK: SW registration failed:", err);
        });

      // Handle reload when the new service worker takes control
      let refreshing = false;
      navigator.serviceWorker.addEventListener("controllerchange", () => {
        if (!refreshing) {
          window.location.reload();
          refreshing = true;
        }
      });
    }
  }, []);

  const handleUpdate = () => {
    if (waitingWorker) {
      waitingWorker.postMessage({ type: "SKIP_WAITING" });
    }
  };


  return <UpdatePrompt waitingWorker={waitingWorker} onUpdate={handleUpdate} />;
}

