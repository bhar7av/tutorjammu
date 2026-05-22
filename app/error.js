"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function Error({ error, reset }) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-[70vh] flex items-center justify-center bg-gray-50 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full text-center">
        <div className="text-8xl mb-8 text-red-500">⚠️</div>
        <h1 className="text-4xl font-extrabold text-gray-900 mb-4 tracking-tight">
          Oops! Something went wrong.
        </h1>
        <p className="text-lg text-gray-500 mb-8">
          We&apos;re sorry, but an unexpected error occurred. Our team has been notified.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={() => reset()}
            className="px-8 py-3 bg-primary text-white font-bold rounded-full hover:bg-primary-dark transition-all duration-300 shadow-md hover:shadow-lg"
          >
            Try Again
          </button>
          <Link
            href="/"
            className="px-8 py-3 bg-white text-gray-700 font-bold border border-gray-200 rounded-full hover:bg-gray-50 transition-all duration-300 shadow-sm"
          >
            Go Home
          </Link>
        </div>
      </div>
    </div>
  );
}
