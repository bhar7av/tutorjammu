"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthContext";
import { saveUserProfile } from "@/lib/firebase";
import SuccessModal from "@/components/SuccessModal";
import ProtectedRoute from "@/components/ProtectedRoute";

function ProfileForm() {
  const { user, userProfile, refreshProfile } = useAuth();
  const router = useRouter();

  const [form, setForm] = useState({ name: "", role: "" });
  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (userProfile) {
      setForm({
        name: userProfile.name || "",
        role: userProfile.role || "student",
      });
    }
  }, [userProfile]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setError("Name cannot be empty");
      return;
    }
    if (!form.role) {
      setError("Role is required");
      return;
    }

    setLoading(true);
    setError("");
    try {
      await saveUserProfile(user.uid, {
        name: form.name.trim(),
        email: user.email,
        role: form.role,
      });
      await refreshProfile(); // Refresh context
      setShowSuccess(true);
    } catch (err) {
      setError("Failed to update profile. Please try again.");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 bg-gray-50">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-extrabold text-gray-900">Edit Profile</h1>
          <p className="mt-2 text-gray-500">Update your account details</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Name */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Full Name</label>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            {/* Email (Read only) */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email Address</label>
              <input
                type="email"
                value={user?.email || ""}
                disabled
                className="w-full px-4 py-3 border border-gray-200 bg-gray-50 text-gray-500 rounded-xl text-sm cursor-not-allowed"
              />
              <p className="text-xs text-gray-400 mt-1">Email cannot be changed</p>
            </div>

            {/* Role */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Account Type</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setForm({ ...form, role: "student" })}
                  className={`p-4 rounded-xl border-2 text-left transition-all ${
                    form.role === "student"
                      ? "border-primary bg-indigo-50 shadow-sm"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className="text-lg mb-1">🎓</div>
                  <div className={`text-sm font-bold ${form.role === "student" ? "text-primary-dark" : "text-gray-700"}`}>
                    Student
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, role: "tutor" })}
                  className={`p-4 rounded-xl border-2 text-left transition-all ${
                    form.role === "tutor"
                      ? "border-orange-500 bg-orange-50 shadow-sm"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className="text-lg mb-1">📚</div>
                  <div className={`text-sm font-bold ${form.role === "tutor" ? "text-orange-700" : "text-gray-700"}`}>
                    Tutor
                  </div>
                </button>
              </div>
            </div>

            {error && (
              <p className="text-sm text-red-500">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-gray-900 text-white font-bold rounded-xl shadow-lg hover:bg-gray-800 transition-all duration-200 disabled:opacity-60"
            >
              {loading ? "Saving..." : "Save Changes"}
            </button>
          </form>
        </div>
      </div>

      <SuccessModal
        isOpen={showSuccess}
        onClose={() => {
          setShowSuccess(false);
          router.push(form.role === "tutor" ? "/become-tutor" : "/");
        }}
        title="Profile Updated"
        message="Your profile details have been successfully updated!"
      />
    </div>
  );
}

export default function ProfilePage() {
  return (
    <ProtectedRoute>
      <ProfileForm />
    </ProtectedRoute>
  );
}
