"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useAuth } from "@/components/AuthContext";
import { signOut, JAMMU_ADMIN_EMAILS, KASHMIR_ADMIN_EMAILS } from "@/lib/firebase";
import { getInitials } from "@/lib/utils";

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const { user, userProfile, loading } = useAuth();

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/tutors", label: "Find Tutors" },
    { href: "/tutors?category=skill", label: "Learn Skills" },
    { href: "/become-tutor", label: "Become a Tutor" },
    { href: "/post-requirement", label: "Post Requirement" },
  ];

  if (userProfile?.role === "tutor") {
    navLinks.push({ href: "/leads", label: "Student Leads" });
  }

  const handleSignOut = async () => {
    try {
      await signOut();
      setProfileOpen(false);
      setMobileOpen(false);
    } catch {
      // ignore
    }
  };

  const displayName = userProfile?.name || user?.displayName || user?.email || "User";
  const roleLabel = userProfile?.role === "tutor" ? "Tutor" : "Student / Parent";
  const roleBadgeColor = userProfile?.role === "tutor"
    ? "bg-orange-100 text-orange-700"
    : "bg-indigo-100 text-primary-dark";

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gray-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <div className="relative w-9 h-9 overflow-hidden rounded-xl shadow-lg shadow-primary/20 group-hover:shadow-primary/30 transition-all duration-300">
              <Image src="/logo.png" alt="Tutor Nest JK Logo" fill sizes="36px" className="object-contain" priority />
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-bold text-gray-900 leading-tight">
                Tutor Nest <span className="text-primary">JK</span>
              </span>
              <span className="text-[10px] text-gray-400 leading-none hidden sm:block">
                Find Home Tutors / Students Near You
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-primary rounded-lg hover:bg-indigo-50 transition-all duration-200"
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-1">
            {/* Auth Section — Visible on all devices */}
            {!loading && (
              user ? (
                /* Logged In — Profile Dropdown */
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <button
                      onClick={() => setProfileOpen(!profileOpen)}
                      className="flex items-center gap-2 pl-2 sm:pl-3 pr-2 py-1.5 rounded-full border border-gray-200 hover:bg-gray-50 transition-colors"
                    >
                      <div className="w-7 h-7 rounded-full bg-gradient-to-br from-primary-light to-primary-dark flex items-center justify-center">
                        <span className="text-white text-[10px] sm:text-xs font-bold">{getInitials(displayName)}</span>
                      </div>
                      <span className="text-sm font-medium text-gray-700 max-w-[100px] truncate hidden sm:block">
                        {displayName.split(" ")[0]}
                      </span>
                      <svg className="w-3 h-3 sm:w-4 sm:h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>

                    {/* Dropdown Menu */}
                    {profileOpen && (
                      <>
                        <div className="fixed inset-0 z-10" onClick={() => setProfileOpen(false)} />
                        <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-gray-100 py-2 z-20">
                          <div className="px-4 py-3 border-b border-gray-100">
                            <p className="text-sm font-bold text-gray-900 truncate">{displayName}</p>
                            <p className="text-xs text-gray-500 truncate">{user.email}</p>
                            <span className={`inline-block mt-1.5 px-2 py-0.5 text-xs font-semibold rounded-full ${roleBadgeColor}`}>
                              {roleLabel}
                            </span>
                          </div>
                          <Link
                            href="/profile"
                            onClick={() => setProfileOpen(false)}
                            className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-2"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            Edit Profile
                          </Link>
                          {(JAMMU_ADMIN_EMAILS.includes(user.email) || KASHMIR_ADMIN_EMAILS.includes(user.email)) && (
                            <Link
                              href={JAMMU_ADMIN_EMAILS.includes(user.email) ? "/admin-jammu" : "/admin-kashmir"}
                              onClick={() => setProfileOpen(false)}
                              className="w-full text-left px-4 py-2.5 text-sm text-primary font-bold hover:bg-gray-50 transition-colors flex items-center gap-2"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                              </svg>
                              Admin Panel
                            </Link>
                          )}
                          <button
                            onClick={handleSignOut}
                            className="w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors flex items-center gap-2"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 113 3v1" />
                            </svg>
                            Log Out
                          </button>
                        </div>
                      </>
                    )}
                  </div>

                  <div className="relative group/bell">
                    <button className="p-2 text-gray-400 hover:text-primary hover:bg-indigo-50 rounded-xl transition-all relative">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                      </svg>
                    </button>
                    
                    {/* Dropdown */}
                    <div className="absolute right-0 mt-3 w-72 sm:w-80 bg-white/95 backdrop-blur-xl rounded-[2rem] shadow-[0_20px_50px_rgba(0,0,0,0.15)] border border-gray-100 py-5 z-50 invisible group-hover/bell:visible opacity-0 group-hover/bell:opacity-100 transition-all translate-y-4 group-hover/bell:translate-y-0 duration-300 ring-1 ring-black/[0.03]">
                      <div className="px-6 mb-4 flex items-center justify-between">
                        <h5 className="text-sm font-black text-gray-900 uppercase tracking-tight">Activity</h5>
                      </div>
                      <div className="px-6 py-10 text-center">
                        <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-3">
                          <svg className="w-6 h-6 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                          </svg>
                        </div>
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">No activity</p>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                /* Logged Out — Login / Sign Up Buttons */
                <div className="flex items-center gap-1 sm:gap-2">
                  <Link
                    href="/login"
                    className="px-3 sm:px-5 py-2 text-sm font-bold text-gray-600 hover:text-primary transition-colors"
                  >
                    Log In
                  </Link>
                  <Link
                    href="/signup"
                    className="hidden sm:flex px-5 py-2.5 bg-primary text-white text-sm font-bold rounded-full shadow-lg shadow-primary/20 hover:shadow-primary/30 hover:-translate-y-0.5 transition-all active:scale-95"
                  >
                    Sign Up
                  </Link>
                </div>
              )
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden p-2 text-gray-600 hover:text-primary transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {mobileOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      <div className={`md:hidden ${mobileOpen ? "block" : "hidden"} bg-white border-t border-gray-100 shadow-md absolute w-full left-0`}>
        <div className="px-4 py-3 space-y-1">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="block px-4 py-3 text-sm font-medium text-gray-700 rounded-lg hover:bg-indigo-50 hover:text-primary transition-colors"
            >
              {link.label}
            </Link>
          ))}

          {/* Mobile Auth Section */}
          {!loading && (
            user ? (
              <div className="border-t border-gray-100 pt-3 mt-3">
                <div className="flex items-center gap-3 px-4 py-2">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-light to-primary-dark flex items-center justify-center">
                    <span className="text-white text-sm font-bold">{getInitials(displayName)}</span>
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-900">{displayName}</p>
                    <span className={`inline-block px-2 py-0.5 text-xs font-semibold rounded-full ${roleBadgeColor}`}>
                      {roleLabel}
                    </span>
                  </div>
                </div>
                <Link
                  href="/profile"
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 rounded-lg transition-colors flex items-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  Edit Profile
                </Link>
                {(JAMMU_ADMIN_EMAILS.includes(user.email) || KASHMIR_ADMIN_EMAILS.includes(user.email)) && (
                  <Link
                    href={JAMMU_ADMIN_EMAILS.includes(user.email) ? "/admin-jammu" : "/admin-kashmir"}
                    onClick={() => setMobileOpen(false)}
                    className="w-full text-left px-4 py-3 text-sm text-primary font-bold hover:bg-gray-50 rounded-lg transition-colors flex items-center gap-2"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                    Admin Panel
                  </Link>
                )}
                <button
                  onClick={handleSignOut}
                  className="w-full text-left px-4 py-3 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors flex items-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                  Log Out
                </button>
              </div>
            ) : (
              <div className="border-t border-gray-100 pt-3 mt-3 space-y-2">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="block px-4 py-3 text-sm font-medium text-gray-700 rounded-lg hover:bg-indigo-50 text-center"
                >
                  Log In
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setMobileOpen(false)}
                  className="block mx-4 px-5 py-3 text-sm font-semibold text-white text-center bg-gradient-to-r from-primary to-primary-dark rounded-full"
                >
                  Sign Up Free
                </Link>
              </div>
            )
          )}
        </div>
      </div>
    </nav>
  );
}
