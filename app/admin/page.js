"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { signInWithEmail, signOut, requestPasswordReset, JAMMU_ADMIN_EMAILS, KASHMIR_ADMIN_EMAILS } from "@/lib/firebase";
import { useAuth } from "@/components/AuthContext";

export default function AdminLoginPortal() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Forgot Password State
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotSuccess, setForgotSuccess] = useState(false);
  const [forgotError, setForgotError] = useState("");

  // If already logged in, route to the correct admin panel or kick out if not admin
  useEffect(() => {
    if (!authLoading && user) {
      if (JAMMU_ADMIN_EMAILS.includes(user.email)) {
        router.replace("/admin-jammu");
      } else if (KASHMIR_ADMIN_EMAILS.includes(user.email)) {
        router.replace("/admin-kashmir");
      } else {
        // Logged in but not an admin, kick them out
        signOut();
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setError("Unauthorized access. This portal is for administrators only.");
      }
    }
  }, [user, authLoading, router]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) {
      setError("Please fill in all fields");
      return;
    }
    setLoading(true);
    setError("");
    
    // Check if the email is an admin email before even attempting login
    const isJammuAdmin = JAMMU_ADMIN_EMAILS.includes(form.email.toLowerCase());
    const isKashmirAdmin = KASHMIR_ADMIN_EMAILS.includes(form.email.toLowerCase());
    
    if (!isJammuAdmin && !isKashmirAdmin) {
      setError("Unauthorized access. This portal is for administrators only.");
      setLoading(false);
      return;
    }

    try {
      await signInWithEmail(form.email, form.password);
      // The useEffect will handle the redirect once `user` populates
    } catch (err) {
      console.error("Admin login error:", err);
      setError("Invalid email or password");
    }
    setLoading(false);
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    if (!forgotEmail) {
      setForgotError("Please enter your email");
      return;
    }
    setForgotLoading(true);
    setForgotError("");
    try {
      await requestPasswordReset(forgotEmail);
      setForgotSuccess(true);
    } catch (err) {
      console.error("Forgot password error:", err);
      setForgotError("Failed to send request. Please try again.");
    }
    setForgotLoading(false);
  };

  if (authLoading || user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900">
        <div className="w-10 h-10 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900 px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="relative w-16 h-16 mx-auto mb-6 rounded-2xl overflow-hidden shadow-2xl shadow-indigo-500/20 border border-gray-800 bg-gray-800 flex items-center justify-center">
            <Image src="/logo.png" alt="Logo" fill sizes="64px" className="object-contain p-2" priority />
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Admin Portal</h1>
          <p className="mt-2 text-gray-400">Secure access restricted to authorized personnel</p>
        </div>

        <div className="bg-gray-800 rounded-2xl shadow-2xl border border-gray-700 p-6 sm:p-8">
          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">Admin Email</label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="admin@tutornestjk.com"
                className="w-full px-4 py-3 bg-gray-900/50 border border-gray-700 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent placeholder:text-gray-600 transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">Password</label>
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="••••••••"
                className="w-full px-4 py-3 bg-gray-900/50 border border-gray-700 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent placeholder:text-gray-600 transition-all"
              />
              <div className="flex justify-end mt-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setForgotEmail(form.email);
                    setShowForgotModal(true);
                    setForgotSuccess(false);
                    setForgotError("");
                  }}
                  className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition-colors"
                >
                  Forgot password?
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 px-4 py-3 bg-red-500/10 border border-red-500/20 rounded-xl">
                <svg className="w-4 h-4 text-red-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <p className="text-sm text-red-400 font-medium">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-3.5 bg-indigo-600 text-white font-bold rounded-xl shadow-lg shadow-indigo-600/20 hover:bg-indigo-500 hover:shadow-xl transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Authenticating...
                </span>
              ) : "Secure Login"}
            </button>
          </form>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div 
            className="bg-gray-800 rounded-[2.5rem] shadow-2xl border border-gray-700 overflow-hidden w-full max-w-[400px] p-8 animate-in zoom-in-95 duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-extrabold text-white">Reset Password</h3>
              <button onClick={() => setShowForgotModal(false)} className="text-gray-400 hover:text-white transition-colors">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {forgotSuccess ? (
              <div className="text-center py-4">
                <div className="w-16 h-16 bg-green-500/20 text-green-400 rounded-full flex items-center justify-center mx-auto mb-4 border border-green-500/30">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h4 className="text-lg font-bold text-white mb-2">Email Sent!</h4>
                <p className="text-sm text-gray-400 mb-6">
                  A password reset link has been sent to your email. Please check your inbox and <strong className="font-bold text-white">spam folder</strong>.
                </p>
                <button
                  onClick={() => setShowForgotModal(false)}
                  className="w-full py-3 bg-gray-700 hover:bg-gray-600 text-white font-bold rounded-xl transition-colors"
                >
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={handleForgotSubmit} className="space-y-4">
                <p className="text-sm text-gray-400 mb-4">
                  Enter your admin email address and we&apos;ll send a secure link to reset your password.
                </p>
                <div>
                  <label className="block text-sm font-semibold text-gray-300 mb-1.5">Email</label>
                  <input
                    type="email" value={forgotEmail} onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="admin@tutornestjk.com"
                    className="w-full px-4 py-3 bg-gray-900/50 border border-gray-700 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent placeholder:text-gray-600 transition-all"
                  />
                </div>
                {forgotError && <p className="text-xs text-red-400 font-medium">{forgotError}</p>}
                <button
                  type="submit" disabled={forgotLoading}
                  className="w-full py-3.5 bg-indigo-600 text-white font-bold rounded-xl shadow-lg shadow-indigo-600/20 hover:bg-indigo-500 hover:shadow-xl transition-all disabled:opacity-60"
                >
                  {forgotLoading ? (
                    <span className="flex items-center justify-center gap-2">
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Sending...
                    </span>
                  ) : "Send Reset Link"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
