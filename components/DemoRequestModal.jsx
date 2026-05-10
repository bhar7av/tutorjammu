"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { createDemoRequest, createAdminNotification, updateStudentProfile } from "@/lib/firebase";
import { useAuth } from "@/components/AuthContext";
import LoginModal from "@/components/LoginModal";

export default function DemoRequestModal({ isOpen, onClose, tutor }) {
  const [mounted, setMounted] = useState(false);
  const { user, userProfile } = useAuth();
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [showLogin, setShowLogin] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Prevent background scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  if (!isOpen || !mounted) return null;

  const subjectsList = tutor.category === "skill" ? tutor.skills : tutor.subjects;
  const allLabel = tutor.category === "skill" ? "All Skills" : "All Subjects";
  const subjects = subjectsList ? [allLabel, ...subjectsList] : [];

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!user) {
      setShowLogin(true);
      return;
    }

    if (userProfile?.role === "tutor") {
      alert("As a tutor, you cannot request a demo. Demos are for students and parents.");
      return;
    }

    if (!subject) return;

    const finalPhone = userProfile?.phone || user.phoneNumber || phone;
    if (!finalPhone || finalPhone.trim() === "") {
      alert("Please provide a phone number so we can contact you.");
      return;
    }

    setLoading(true);
    try {
      // Save phone to profile if it was missing
      if (!userProfile?.phone && !user.phoneNumber && phone) {
        try {
          await updateStudentProfile(user.uid, { phone: phone.trim() });
        } catch (e) {
          console.error("Failed to update profile phone:", e);
        }
      }

      await createDemoRequest({
        studentId: user.uid,
        studentName: userProfile?.name || user.displayName || "Student",
        studentEmail: user.email || "",
        studentPhone: finalPhone,
        tutorId: tutor.id,
        tutorUserId: tutor.userId || null,
        tutorName: tutor.name || "Unknown",
        subject: subject || "",
        message: message ? message.trim() : "",
        area: tutor.area || "",
      });
      
      // Notify Admin
      await createAdminNotification(
        "demo_request",
        `New Demo Request: ${userProfile?.name || user.displayName || "Student"} requested a demo with ${tutor.name || "Unknown"} for ${subject}.`,
        { tutorId: tutor.id, studentId: user.uid, subject: subject || "" }
      );
      
      setSuccess(true);
    } catch (err) {
      console.error("Demo request failed:", err);
    }
    setLoading(false);
  };

  const handleClose = () => {
    setSuccess(false);
    setSubject("");
    setMessage("");
    setPhone("");
    onClose();
  };

  return createPortal(
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4 transition-all duration-300" onClick={handleClose}>
        <div
          className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-300"
          onClick={(e) => e.stopPropagation()}
        >
          {success ? (
            /* Success State */
            <div className="p-8 text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Demo Requested!</h3>
              <p className="text-gray-500 mb-6">
                Our team will review your request and connect you with <strong>{tutor.name}</strong> for a demo class. We&apos;ll be in touch soon!
              </p>
              <button
                onClick={handleClose}
                className="px-8 py-3 bg-primary text-white font-bold rounded-xl hover:bg-primary-dark transition-colors"
              >
                Got it!
              </button>
            </div>
          ) : (
            /* Form State */
            <>
              {/* Header */}
              <div className="p-6 border-b border-gray-100 bg-gradient-to-r from-indigo-50 to-purple-50">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">Request a Demo</h3>
                    <p className="text-sm text-gray-500 mt-0.5">
                      with <span className="font-semibold text-primary-dark">{tutor.name}</span>
                    </p>
                  </div>
                  <button
                    onClick={handleClose}
                    className="w-8 h-8 rounded-full bg-white/80 flex items-center justify-center hover:bg-white transition-colors"
                  >
                    <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>
              {/* Form */}
              <form onSubmit={handleSubmit} className="p-6 space-y-5">
                {/* Subject Selection */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    What do you want to learn? *
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {subjects?.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setSubject(s)}
                        className={`px-4 py-2 rounded-xl text-sm font-medium border transition-all ${
                          subject === s
                            ? "bg-primary text-white border-primary shadow-md shadow-primary/20"
                            : "bg-gray-50 text-gray-700 border-gray-200 hover:border-primary-light hover:bg-indigo-50"
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                  {!subject && (
                    <p className="text-xs text-gray-400 mt-1.5">Select a subject to continue</p>
                  )}
                </div>

                {/* Message */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                    Message <span className="font-normal text-gray-400">(optional)</span>
                  </label>
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us about your learning goals, preferred timings, etc."
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none min-h-[80px]"
                  />
                </div>

                {/* Phone Number (if missing) */}
                {!(userProfile?.phone || user?.phoneNumber) && (
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Enter your phone number"
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                    />
                  </div>
                )}

                {/* Submit */}
                <button
                  type="submit"
                  disabled={loading || !subject || (!(userProfile?.phone || user?.phoneNumber) && !phone.trim())}
                  className="w-full py-3.5 bg-gradient-to-r from-primary to-primary-dark text-white font-bold rounded-xl shadow-lg shadow-primary/20 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Requesting...
                    </>
                  ) : (
                    <>
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      Request a Demo Class
                    </>
                  )}
                </button>

                {/* Trust note */}
                <p className="text-xs text-gray-400 text-center flex items-center justify-center gap-1.5">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                  Your contact info is kept private. Our team handles the connection.
                </p>
              </form>
            </>
          )}
        </div>
      </div>

      <LoginModal isOpen={showLogin} onClose={() => setShowLogin(false)} />
    </>,
    document.body
  );
}
