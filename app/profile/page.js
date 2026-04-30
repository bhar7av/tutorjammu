"use client";

import { useState, useEffect, useCallback } from "react";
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
  const [requirements, setRequirements] = useState([]);
  const [reqLoading, setReqLoading] = useState(false);
  const [interestedCount, setInterestedCount] = useState(0);
  const [tutorData, setTutorData] = useState(null);

  const fetchRequirements = useCallback(async () => {
    setReqLoading(true);
    try {
      const { getUserRequirements, getTutorByUserId, getRequirements } = await import("@/lib/firebase");
      
      if (userProfile?.role === "student") {
        const data = await getUserRequirements(user.uid);
        setRequirements(data);
      } else if (userProfile?.role === "tutor") {
        const tutor = await getTutorByUserId(user.uid);
        setTutorData(tutor);
        
        // Get count of interested leads
        const allLeads = await getRequirements(true);
        const myInterest = allLeads.filter(l => l.interestedTutors?.includes(user.uid));
        setInterestedCount(myInterest.length);
      }
    } catch (err) {
      console.error("Failed to fetch profile data:", err);
    }
    setReqLoading(false);
  }, [user, userProfile]);

  useEffect(() => {
    if (userProfile) {
      setTimeout(() => {
        setForm({
          name: userProfile.name || "",
          role: userProfile.role || "student",
        });

        if (user?.uid) {
          fetchRequirements();
        }
      }, 0);
    }
  }, [userProfile, user, fetchRequirements]);

  const handleDeleteRequirement = async (reqId) => {
    if (!confirm("Are you sure you want to delete this requirement?")) return;
    try {
      const { deleteRequirement } = await import("@/lib/firebase");
      await deleteRequirement(reqId);
      setRequirements(requirements.filter(r => r.id !== reqId));
    } catch (err) {
      alert("Failed to delete requirement.");
    }
  };

  const handleToggleStatus = async (reqId, currentStatus) => {
    try {
      const { toggleRequirementStatus } = await import("@/lib/firebase");
      const newStatus = await toggleRequirementStatus(reqId, currentStatus);
      setRequirements(requirements.map(r => r.id === reqId ? { ...r, status: newStatus } : r));
    } catch (err) {
      alert("Failed to update status.");
    }
  };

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
      const isRoleChanging = userProfile?.role && userProfile.role !== form.role;

      if (isRoleChanging) {
        const { requestRoleChange } = await import("@/lib/firebase");
        await requestRoleChange(
          user.uid,
          userProfile.role,
          form.role,
          form.name.trim()
        );
        
        // Update name anyway, but don't change role yet
        await saveUserProfile(user.uid, {
          name: form.name.trim(),
          email: user.email,
        });
        
        await refreshProfile();
        alert("Your request to change role to " + (form.role === 'tutor' ? 'Tutor' : 'Student') + " has been sent to admin for approval.");
        setShowSuccess(true);
      } else {
        await saveUserProfile(user.uid, {
          name: form.name.trim(),
          email: user.email,
          role: form.role,
        });
        await refreshProfile(); // Refresh context
        setShowSuccess(true);
      }
    } catch (err) {
      console.error(err);
      setError("Failed to update profile. Please try again.");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen py-12 px-4 bg-gray-50">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">Your Profile</h1>
          <p className="mt-3 text-gray-500 text-lg">Manage your account and tutor requirements</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Sidebar: Profile Info */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 sticky top-24">
              <div className="flex flex-col items-center mb-6">
                <div className="w-20 h-20 rounded-full bg-primary text-white flex items-center justify-center text-3xl font-bold mb-3 shadow-lg shadow-primary/20">
                  {form.name?.[0]?.toUpperCase() || "U"}
                </div>
                <h2 className="text-xl font-bold text-gray-900">{form.name}</h2>
                <p className="text-sm text-gray-500">{user?.email}</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1 ml-1">Full Name</label>
                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 bg-gray-50 border-none rounded-xl text-sm font-semibold focus:ring-2 focus:ring-primary transition-all"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">Account Type</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, role: "student" })}
                      className={`py-2 rounded-xl border text-xs font-bold transition-all ${
                        form.role === "student" ? "bg-primary text-white border-primary" : "border-gray-200 text-gray-500 hover:border-gray-300"
                      }`}
                    >
                      Student
                    </button>
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, role: "tutor" })}
                      className={`py-2 rounded-xl border text-xs font-bold transition-all ${
                        form.role === "tutor" ? "bg-orange-500 text-white border-orange-500" : "border-gray-200 text-gray-500 hover:border-gray-300"
                      }`}
                    >
                      Tutor
                    </button>
                  </div>
                </div>

                {error && <p className="text-xs text-red-500 text-center">{error}</p>}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 bg-gray-900 text-white font-bold rounded-xl shadow-md hover:bg-gray-800 transition-all disabled:opacity-60 mt-2"
                >
                  {loading ? "Saving..." : "Update Profile"}
                </button>
              </form>

              {userProfile?.role === "tutor" && (
                <button
                  onClick={() => router.push("/become-tutor")}
                  className="w-full mt-4 py-3 bg-white border-2 border-orange-500 text-orange-600 font-bold rounded-xl hover:bg-orange-50 transition-all flex items-center justify-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                  Edit Tutor Details
                </button>
              )}
            </div>
          </div>

          {/* Main Content: Requirements */}
          <div className="lg:col-span-2">
            {userProfile?.role === "student" ? (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-2xl font-bold text-gray-900">My Requirements</h3>
                  <button
                    onClick={() => router.push("/post-requirement")}
                    className="px-5 py-2 bg-primary text-white text-sm font-bold rounded-full hover:shadow-lg transition-all"
                  >
                    + Post New
                  </button>
                </div>

                {reqLoading ? (
                  <div className="bg-white rounded-3xl p-12 text-center border border-dashed border-gray-200">
                    <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4" />
                    <p className="text-gray-500 font-medium">Loading requirements...</p>
                  </div>
                ) : requirements.length > 0 ? (
                  <div className="grid gap-4">
                    {requirements.map((req) => (
                      <div key={req.id} className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 hover:border-primary-light transition-all group">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <span className="px-3 py-1 bg-indigo-50 text-primary text-[10px] font-bold uppercase rounded-full">
                                {req.subject}
                              </span>
                              <span className="px-3 py-1 bg-orange-50 text-orange-600 text-[10px] font-bold uppercase rounded-full">
                                Class {req.studentClass}
                              </span>
                              <span className={`px-3 py-1 text-[10px] font-bold uppercase rounded-full ${
                                req.status === "closed" ? "bg-red-50 text-red-600" : "bg-green-50 text-green-600"
                              }`}>
                                {req.status === "closed" ? "Closed" : "Open"}
                              </span>
                            </div>
                            <h4 className="text-lg font-bold text-gray-900 group-hover:text-primary transition-colors">
                              {req.title || `Tutor needed for ${req.subject}`}
                            </h4>
                            <p className="text-sm text-gray-500 mt-1 line-clamp-2">{req.description}</p>
                            <div className="flex items-center gap-4 mt-4 text-xs text-gray-400 font-medium">
                              <span className="flex items-center gap-1.5">
                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                                {req.area}
                              </span>
                              <span className="flex items-center gap-1.5">
                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                                {new Date(req.createdAt).toLocaleDateString()}
                              </span>
                              <span className="flex items-center gap-1.5 text-indigo-600 font-bold">
                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
                                {req.interestedTutors?.length || 0} Interested
                              </span>
                            </div>
                          </div>
                          <div className="flex flex-col gap-2">
                            <button
                              onClick={() => handleToggleStatus(req.id, req.status)}
                              className={`p-2 rounded-lg transition-all ${
                                req.status === "closed" ? "text-green-500 hover:bg-green-50" : "text-gray-400 hover:text-red-500 hover:bg-red-50"
                              }`}
                              title={req.status === "closed" ? "Open Requirement" : "Close Requirement"}
                            >
                              {req.status === "closed" ? (
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                              ) : (
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                              )}
                            </button>
                            <button
                              onClick={() => router.push(`/post-requirement?edit=${req.id}`)}
                              className="p-2 text-gray-400 hover:text-primary hover:bg-indigo-50 rounded-lg transition-all"
                              title="Edit Requirement"
                            >
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                            </button>
                            <button
                              onClick={() => handleDeleteRequirement(req.id)}
                              className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                              title="Delete Requirement"
                            >
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="bg-white rounded-3xl p-12 text-center border-2 border-dashed border-gray-100">
                    <div className="text-4xl mb-4">📝</div>
                    <p className="text-gray-500 font-medium mb-6">You haven&apos;t posted any requirements yet.</p>
                    <button
                      onClick={() => router.push("/post-requirement")}
                      className="px-8 py-3 bg-primary text-white font-bold rounded-2xl hover:shadow-lg transition-all"
                    >
                      Post Your First Requirement
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-white rounded-3xl p-12 text-center border border-gray-100 shadow-sm">
                <div className="text-5xl mb-6">🧑‍🏫</div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Tutor Dashboard</h3>
                <p className="text-gray-500 max-w-md mx-auto mb-8">
                  As a tutor, you can browse student leads and manage your availability. 
                  Keep your profile updated to increase your visibility.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-6 bg-indigo-50 text-primary rounded-3xl border border-indigo-100 flex flex-col items-center justify-center">
                    <span className="text-3xl font-extrabold">{interestedCount}</span>
                    <span className="text-xs font-bold uppercase tracking-wider mt-1">Interested Leads</span>
                  </div>
                  <button
                    onClick={() => router.push("/leads")}
                    className="p-6 bg-white text-gray-800 font-bold rounded-3xl hover:bg-gray-50 transition-all border border-gray-100 shadow-sm"
                  >
                    View All Leads
                  </button>
                  <button
                    onClick={() => router.push("/become-tutor")}
                    className="p-6 bg-white text-gray-800 font-bold rounded-3xl hover:bg-gray-50 transition-all border border-gray-100 shadow-sm"
                  >
                    Edit Portfolio
                  </button>
                </div>
                
                {tutorData?.isVerified && (
                  <div className="mt-8 p-4 bg-blue-50 border border-blue-100 rounded-2xl flex items-center justify-center gap-2 text-blue-700 font-bold text-sm">
                    <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                    </svg>
                    Your Profile is Verified
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <SuccessModal
        isOpen={showSuccess}
        onClose={() => setShowSuccess(false)}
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
