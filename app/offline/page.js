"use client";

import Link from "next/link";

export default function OfflinePage() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        {/* Offline Icon */}
        <div className="w-24 h-24 mx-auto mb-8 rounded-full bg-indigo-50 flex items-center justify-center">
          <svg
            className="w-12 h-12 text-primary"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M18.364 5.636a9 9 0 010 12.728M5.636 5.636a9 9 0 000 12.728M12 12h.01M8.464 8.464a5 5 0 017.072 0M8.464 15.536a5 5 0 007.072 0"
            />
            <line
              x1="4"
              y1="4"
              x2="20"
              y2="20"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
            />
          </svg>
        </div>

        <h1 className="text-3xl font-extrabold text-gray-900 mb-3">
          You&apos;re Offline
        </h1>
        <p className="text-gray-500 text-lg mb-8 leading-relaxed">
          It looks like you&apos;ve lost your internet connection. Don&apos;t
          worry — your data is safe. Reconnect and try again.
        </p>

        <div className="space-y-3">
          <button
            onClick={() => window.location.reload()}
            className="w-full px-6 py-3.5 bg-primary text-white font-bold rounded-xl hover:bg-primary-dark transition-colors shadow-lg shadow-primary/30"
          >
            Try Again
          </button>
          <Link
            href="/"
            className="block w-full px-6 py-3.5 bg-gray-100 text-gray-700 font-semibold rounded-xl hover:bg-gray-200 transition-colors"
          >
            Go to Homepage
          </Link>
        </div>

        <p className="mt-8 text-sm text-gray-400">
          Pages you&apos;ve visited before may still be available offline.
        </p>
      </div>
    </div>
  );
}
