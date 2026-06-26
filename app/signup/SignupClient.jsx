"use client";

import { useState, Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { signUpWithEmail, signInWithGoogle, saveUserProfile } from "@/lib/firebase";
import { useAuth } from "@/components/AuthContext";

function SignUpForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const returnUrl = searchParams.get("returnUrl") || "/";

  const [form, setForm] = useState({
    name: "", email: "", password: "", confirmPassword: "",
  });
  const [role, setRole] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  // For Google sign-in: show role picker if new user
  const [pendingGoogleUser, setPendingGoogleUser] = useState(null);

  useEffect(() => {
    // Enforce region selection
    const currentRegion = typeof window !== "undefined" ? localStorage.getItem("tutorjammu_region") : null;
    if (!currentRegion) {
      router.push(`/?returnUrl=${encodeURIComponent(window.location.pathname + window.location.search)}`);
      return;
    }

    if (user && !pendingGoogleUser) {
      router.push(returnUrl);
    }
  }, [user, pendingGoogleUser, router, returnUrl]);

  if (user && !pendingGoogleUser) {
    return null;
  }

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const validate = () => {
    if (!form.name.trim()) return "Name is required";
    if (!form.email.trim()) return "Email is required";
    if (!form.password) return "Password is required";
    if (form.password.length < 6) return "Password must be at least 6 characters";
    if (form.password !== form.confirmPassword) return "Passwords don't match";
    if (!role) return "Please select your role";
    return null;
  };

  const handleEmailSignUp = async (e) => {
    e.preventDefault();
    const validationError = validate();
    if (validationError) { setError(validationError); return; }

    setLoading(true);
    setError("");
    const region = localStorage.getItem("tutorjammu_region");
    try {
      await signUpWithEmail(form.email, form.password, form.name, role, region);
      router.push(role === "tutor" ? "/become-tutor" : "/complete-profile");
    } catch (err) {
      console.error("Signup error:", err);
      const code = err?.code || "";
      if (code === "auth/email-already-in-use") {
        setError("An account with this email already exists. Try logging in.");
      } else if (code === "auth/weak-password") {
        setError("Password is too weak. Use at least 6 characters.");
      } else if (code === "auth/invalid-email") {
        setError("Please enter a valid email address.");
      } else if (code === "auth/operation-not-allowed") {
        setError("Email/Password signup is not enabled in Firebase Console.");
      } else {
        setError("Sign up failed. Please check your internet connection.");
      }
    }
    setLoading(false);
  };

  const handleGoogleSignUp = async () => {
    setGoogleLoading(true);
    setError("");
    try {
      const { user: gUser, isNewUser } = await signInWithGoogle();
      if (isNewUser) {
        // Need to pick a role
        setPendingGoogleUser(gUser);
      } else {
        router.push(returnUrl);
      }
    } catch (err) {
      console.error("Google signup error:", err);
      if (err?.code !== "auth/popup-closed-by-user") {
        setError("Google sign-up failed. Please try again.");
      }
    }
    setGoogleLoading(false);
  };

  const handleGoogleRoleSave = async (selectedRole) => {
    if (!pendingGoogleUser) return;
    setLoading(true);
    const region = localStorage.getItem("tutorjammu_region");
    try {
      await saveUserProfile(pendingGoogleUser.uid, {
        name: pendingGoogleUser.displayName || "User",
        email: pendingGoogleUser.email,
        role: selectedRole,
        region,
      });
      router.push(selectedRole === "tutor" ? "/become-tutor" : "/complete-profile");
    } catch (err) {
      console.error("Profile save error:", err);
      setError("Failed to save profile. Please try again.");
    }
    setLoading(false);
  };

  // If Google user needs to pick a role
  if (pendingGoogleUser) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center py-12 px-4">
        <div className="w-full max-w-md text-center">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
            <div className="relative w-16 h-16 mx-auto mb-4 rounded-2xl overflow-hidden shadow-lg border border-gray-100">
              <Image src="/logo.png" alt="Tutor Nest JK" fill sizes="64px" className="object-contain" priority />
            </div>
            <h2 className="text-2xl font-extrabold text-gray-900 mb-2">
              Welcome, {pendingGoogleUser.displayName}!
            </h2>
            <p className="text-gray-500 mb-8">How would you like to use Tutor Nest JK?</p>

            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => handleGoogleRoleSave("student")}
                disabled={loading}
                className="group p-6 bg-white border-2 border-gray-200 rounded-2xl hover:border-primary hover:bg-indigo-50 transition-all disabled:opacity-60"
              >
                <div className="text-3xl mb-3">🎓</div>
                <div className="font-bold text-gray-900 group-hover:text-primary">Student / Parent</div>
                <div className="text-xs text-gray-500 mt-1">Find tutors nearby</div>
              </button>
              <button
                onClick={() => handleGoogleRoleSave("tutor")}
                disabled={loading}
                className="group p-6 bg-white border-2 border-gray-200 rounded-2xl hover:border-orange-500 hover:bg-orange-50 transition-all disabled:opacity-60"
              >
                <div className="text-3xl mb-3">📚</div>
                <div className="font-bold text-gray-900 group-hover:text-orange-600">Tutor</div>
                <div className="text-xs text-gray-500 mt-1">List my services</div>
              </button>
            </div>

            {loading && (
              <div className="mt-4 flex items-center justify-center gap-2 text-sm text-gray-500">
                <div className="w-4 h-4 border-2 border-gray-300 border-t-primary rounded-full animate-spin" />
                Setting up your account...
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-6 group">
            <div className="relative w-10 h-10 rounded-xl overflow-hidden shadow-lg border border-gray-100 group-hover:scale-105 transition-transform">
              <Image src="/logo.png" alt="Tutor Nest JK Logo" fill sizes="40px" className="object-contain" priority />
            </div>
            <span className="text-xl font-bold text-gray-900">
              Tutor Nest <span className="text-primary">JK</span>
            </span>
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">Create your account</h1>
          <p className="mt-2 text-gray-500">Join Tutor Nest JK — it&apos;s free</p>
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sm:p-8">
          {/* Google Sign-up */}
          <button
            onClick={handleGoogleSignUp}
            disabled={googleLoading}
            className="w-full flex items-center justify-center gap-3 px-4 py-3 bg-white border-2 border-gray-200 rounded-xl text-sm font-semibold text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-all disabled:opacity-60"
          >
            {googleLoading ? (
              <div className="w-5 h-5 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin" />
            ) : (
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
            )}
            Continue with Google
          </button>

          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px bg-gray-200" />
            <span className="text-xs text-gray-400 font-medium uppercase">or</span>
            <div className="flex-1 h-px bg-gray-200" />
          </div>

          {/* Email Form */}
          <form onSubmit={handleEmailSignUp} className="space-y-4">
            {/* Role Selector */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">I am a... *</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => { setRole("student"); setError(""); }}
                  className={`p-4 rounded-xl border-2 text-left transition-all ${
                    role === "student"
                      ? "border-primary bg-indigo-50 shadow-sm"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className="text-xl mb-1">🎓</div>
                  <div className={`text-sm font-bold ${role === "student" ? "text-primary-dark" : "text-gray-700"}`}>
                    Student / Parent
                  </div>
                  <div className="text-xs text-gray-500 mt-0.5">Looking for a tutor</div>
                </button>
                <button
                  type="button"
                  onClick={() => { setRole("tutor"); setError(""); }}
                  className={`p-4 rounded-xl border-2 text-left transition-all ${
                    role === "tutor"
                      ? "border-orange-500 bg-orange-50 shadow-sm"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className="text-xl mb-1">📚</div>
                  <div className={`text-sm font-bold ${role === "tutor" ? "text-orange-700" : "text-gray-700"}`}>
                    Tutor
                  </div>
                  <div className="text-xs text-gray-500 mt-0.5">I want to teach</div>
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Full Name *</label>
              <input
                type="text" name="name" value={form.name} onChange={handleChange}
                placeholder="Your full name" autoComplete="name"
                className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email *</label>
              <input
                type="email" name="email" value={form.email} onChange={handleChange}
                placeholder="you@example.com" autoComplete="email"
                className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Password *</label>
              <input
                type="password" name="password" value={form.password} onChange={handleChange}
                placeholder="At least 6 characters" autoComplete="new-password"
                className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Confirm Password *</label>
              <input
                type="password" name="confirmPassword" value={form.confirmPassword} onChange={handleChange}
                placeholder="Re-enter password" autoComplete="new-password"
                className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>

            {error && (
              <div className="flex items-center gap-2 px-4 py-3 bg-red-50 border border-red-100 rounded-xl">
                <svg className="w-4 h-4 text-red-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            <button
              type="submit" disabled={loading}
              className="w-full py-3.5 bg-gradient-to-r from-primary to-primary-dark text-white font-bold rounded-xl shadow-lg shadow-primary/30 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Creating account...
                </span>
              ) : "Create Account"}
            </button>
          </form>
        </div>

        {/* Login Link */}
        <p className="text-center text-sm text-gray-500 mt-6">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-primary hover:text-primary-dark">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function SignUpPage() {
  return (
    <Suspense fallback={
      <div className="min-h-[80vh] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-indigo-200 border-t-primary rounded-full animate-spin" />
      </div>
    }>
      <SignUpForm />
    </Suspense>
  );
}
