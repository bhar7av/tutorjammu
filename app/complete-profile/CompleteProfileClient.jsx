"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { AREAS, CLASSES } from "@/lib/constants";
import { updateStudentProfile } from "@/lib/firebase";
import ProtectedRoute from "@/components/ProtectedRoute";
import { useAuth } from "@/components/AuthContext";
import SuccessModal from "@/components/SuccessModal";

function CompleteProfileForm() {
  const { user, userProfile, refreshProfile } = useAuth();
  const router = useRouter();

  const [form, setForm] = useState({
    phone: "",
    whatsapp: "",
    area: "",
    grade: "",
    subjectsOfInterest: "",
    gender: "",
  });
  
  const [sameAsPhone, setSameAsPhone] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [showSuccess, setShowSuccess] = useState(false);

  // If already completed, prepopulate or redirect? Let's just prepopulate and allow editing
  useEffect(() => {
    if (userProfile) {
      const timer = setTimeout(() => {
        setForm((prev) => ({
          ...prev,
          phone: userProfile.phone || "",
          whatsapp: userProfile.whatsapp || "",
          area: userProfile.area || "",
          grade: userProfile.grade || "",
          subjectsOfInterest: userProfile.subjectsOfInterest || "",
          gender: userProfile.gender || "",
        }));
        if (userProfile.whatsapp && userProfile.phone && userProfile.whatsapp !== userProfile.phone) {
          setSameAsPhone(false);
        }
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [userProfile]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  };

  const validate = () => {
    const errs = {};
    if (!form.phone.trim()) errs.phone = "Phone number is required";
    else if (!/^\d{10}$/.test(form.phone.trim())) errs.phone = "Enter a valid 10-digit number";

    if (!sameAsPhone) {
      if (!form.whatsapp.trim()) errs.whatsapp = "WhatsApp number is required";
      else if (!/^\d{10}$/.test(form.whatsapp.trim())) errs.whatsapp = "Enter a valid 10-digit WhatsApp number";
    }

    if (!form.area) errs.area = "Select your area";
    if (!form.grade) errs.grade = "Select your grade/class";
    if (!form.subjectsOfInterest.trim()) errs.subjectsOfInterest = "Please enter at least one subject";
    if (!form.gender) errs.gender = "Please select your gender";
    
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    
    setLoading(true);
    try {
      const data = {
        ...form,
        whatsapp: sameAsPhone ? form.phone : form.whatsapp,
      };
      
      await updateStudentProfile(user.uid, data);
      await refreshProfile();
      setShowSuccess(true);
    } catch (err) {
      console.error("Profile update error:", err);
      setErrors({ submit: "Failed to update profile. Please try again." });
    }
    setLoading(false);
  };

  const handleSuccessClose = () => {
    setShowSuccess(false);
    router.push("/");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10 sm:py-16">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-indigo-100 text-primary-dark rounded-full text-sm font-medium mb-4">
            🎓 Welcome to Tutor Nest JK
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900">
            Complete Your Profile
          </h1>
          <p className="mt-3 text-gray-500 text-lg">
            Tell us a bit more about yourself so we can find the best tutors for you.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sm:p-8 space-y-6">
          
          {errors.submit && (
            <div className="p-3 bg-red-50 text-red-600 text-sm rounded-xl border border-red-100">
              {errors.submit}
            </div>
          )}

          {/* Phone */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Phone Number *</label>
            <input type="tel" name="phone" value={form.phone} onChange={handleChange} placeholder="10-digit number"
              className={`w-full px-4 py-3 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary ${errors.phone ? "border-red-300" : "border-gray-200"}`} />
            {errors.phone && <p className="mt-1 text-xs text-red-500">{errors.phone}</p>}
          </div>

          {/* WhatsApp */}
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <label className="text-sm font-semibold text-gray-700">WhatsApp Number *</label>
              <label className="flex items-center gap-1.5 text-sm text-gray-500 cursor-pointer">
                <input type="checkbox" checked={sameAsPhone} onChange={() => { setSameAsPhone(!sameAsPhone); setErrors((e) => ({ ...e, whatsapp: "" })); }}
                  className="rounded border-gray-300 text-primary focus:ring-primary" />
                Same as phone
              </label>
            </div>
            {!sameAsPhone && (
              <>
                <input type="tel" name="whatsapp" value={form.whatsapp} onChange={handleChange} placeholder="10-digit WhatsApp number"
                  className={`w-full px-4 py-3 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary ${errors.whatsapp ? "border-red-300" : "border-gray-200"}`} />
                {errors.whatsapp && <p className="mt-1 text-xs text-red-500">{errors.whatsapp}</p>}
              </>
            )}
          </div>

          {/* Area */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Your Area / Location *</label>
            <input 
              type="text" 
              name="area" 
              list="areas-list"
              value={form.area} 
              onChange={handleChange} 
              placeholder="Type your area (e.g. Gandhi Nagar)"
              className={`w-full px-4 py-3 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary ${errors.area ? "border-red-300" : "border-gray-200"}`} 
            />
            <datalist id="areas-list">
              {AREAS.map((a) => (<option key={a} value={a} />))}
            </datalist>
            {errors.area && <p className="mt-1 text-xs text-red-500">{errors.area}</p>}
          </div>

          {/* Grade / Class */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Grade / Class *</label>
            <select name="grade" value={form.grade} onChange={handleChange}
              className={`w-full px-4 py-3 border rounded-xl text-sm appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary ${errors.grade ? "border-red-300" : "border-gray-200"}`}>
              <option value="">Select your class</option>
              {CLASSES.map((c) => (<option key={c} value={c}>{c.includes("Pre") ? c : `Class ${c}`}</option>))}
              <option value="College">College / University</option>
              <option value="Other">Other / Skill Learning</option>
            </select>
            {errors.grade && <p className="mt-1 text-xs text-red-500">{errors.grade}</p>}
          </div>

          {/* Subjects of Interest */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Subjects you want to learn *</label>
            <input 
              type="text" 
              name="subjectsOfInterest" 
              value={form.subjectsOfInterest} 
              onChange={handleChange} 
              placeholder="e.g. Mathematics, Science, Guitar"
              className={`w-full px-4 py-3 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary ${errors.subjectsOfInterest ? "border-red-300" : "border-gray-200"}`}
            />
            {errors.subjectsOfInterest && <p className="mt-1 text-xs text-red-500">{errors.subjectsOfInterest}</p>}
          </div>

          {/* Gender */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Gender *</label>
            <div className="flex gap-3">
              {["Male", "Female", "Other"].map((g) => (
                <label
                  key={g}
                  className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl border-2 cursor-pointer text-sm font-semibold transition-all ${
                    form.gender === g
                      ? "border-primary bg-primary/5 text-primary"
                      : "border-gray-200 text-gray-500 hover:border-primary/40"
                  }`}
                >
                  <input
                    type="radio"
                    name="gender"
                    value={g}
                    checked={form.gender === g}
                    onChange={handleChange}
                    className="hidden"
                  />
                  {g === "Male" ? "👦" : g === "Female" ? "👧" : "🧑"} {g}
                </label>
              ))}
            </div>
            {errors.gender && <p className="mt-1 text-xs text-red-500">{errors.gender}</p>}
          </div>

          {/* Submit */}
          <button type="submit" disabled={loading}
            className="w-full py-3.5 bg-gradient-to-r from-primary to-primary-dark text-white font-bold rounded-xl shadow-lg shadow-primary/30 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed">
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin w-5 h-5" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Saving...
              </span>
            ) : "Save Profile"}
          </button>
        </form>
      </div>

      <SuccessModal 
        isOpen={showSuccess} 
        onClose={handleSuccessClose}
        title="Profile Complete!" 
        message="Your details have been saved successfully. You can now post a requirement or request demo classes."
        actionButton={
          <button
            onClick={handleSuccessClose}
            className="w-full px-6 py-3.5 bg-primary hover:bg-primary-dark text-white font-bold rounded-xl shadow-lg shadow-primary/20 hover:-translate-y-0.5 transition-all duration-200"
          >
            Go to Homepage
          </button>
        }
      />
    </div>
  );
}

export default function CompleteProfilePage() {
  return (
    <ProtectedRoute requiredRole="student">
      <CompleteProfileForm />
    </ProtectedRoute>
  );
}
