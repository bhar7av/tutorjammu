"use client";

import { useState, useEffect } from "react";

export default function UpdatePrompt({ waitingWorker, onUpdate }) {
  if (!waitingWorker) return null;

  return (
    <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[9999] w-full max-w-[calc(100%-2rem)] sm:max-w-sm animate-in slide-in-from-top-10 fade-in duration-500">
      <div className="bg-white/90 backdrop-blur-xl border border-primary/20 shadow-2xl rounded-2xl p-5 max-w-sm flex flex-col gap-4 ring-1 ring-black/5">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary to-primary-dark flex items-center justify-center shrink-0 shadow-lg shadow-primary/20">
            <svg className="w-6 h-6 text-white animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </div>
          <div>
            <h4 className="text-sm font-bold text-gray-900">Update Available!</h4>
            <p className="text-xs text-gray-500 mt-1 leading-relaxed">
              A new version of Tutor Nest JK is available with new features and fixes.
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <button
            onClick={onUpdate}
            className="flex-1 py-2.5 bg-primary text-white text-xs font-bold rounded-xl shadow-md hover:shadow-lg hover:shadow-primary/20 hover:-translate-y-0.5 transition-all active:scale-95"
          >
            Update Now
          </button>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2.5 bg-gray-100 text-gray-600 text-xs font-bold rounded-xl hover:bg-gray-200 transition-all"
          >
            Later
          </button>
        </div>
      </div>
    </div>
  );
}
