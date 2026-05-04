"use client";

import Link from "next/link";
import { useAuth } from "@/components/AuthContext";

export default function CompleteProfileBanner() {
  const { userProfile, loading } = useAuth();

  if (loading || !userProfile) return null;

  // Show only if the user is a student and hasn't completed their profile
  if (userProfile.role === "student" && !userProfile.profileCompleted) {
    return (
      <div className="bg-indigo-600 px-4 py-3 text-white sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-x-6">
          <div className="flex items-center gap-x-4">
            <span className="text-xl">👋</span>
            <p className="text-sm font-medium leading-6">
              <strong className="font-semibold">Action Required:</strong> Please complete your profile to help us find the best tutors for you.
            </p>
          </div>
          <Link
            href="/complete-profile"
            className="flex-none rounded-full bg-white px-3.5 py-1.5 text-sm font-semibold text-indigo-600 shadow-sm hover:bg-indigo-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white transition-colors"
          >
            Complete Profile <span aria-hidden="true">&rarr;</span>
          </Link>
        </div>
      </div>
    );
  }

  return null;
}
