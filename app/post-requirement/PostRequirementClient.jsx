"use client";

import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { addRequirement, updateRequirement, getRequirementById, createAdminNotification } from "@/lib/firebase";
import { useAuth } from "@/components/AuthContext";
import { AREAS, SUBJECTS, CLASSES, SKILLS } from "@/lib/constants";
import SuccessModal from "@/components/SuccessModal";
import ProtectedRoute from "@/components/ProtectedRoute";

function PostRequirementForm() {
  const { user, userProfile } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get("edit");
  
  const [form, setForm] = useState({
    name: "", gender: "", class: "", subject: "", area: "", budget: "",
    category: "academic", // 'academic' or 'skill'
    mode: "Offline",
  });
  const [isEditing, setIsEditing] = useState(false);
  const [initialized, setInitialized] = useState(false);

  // Enforce region selection
  useEffect(() => {
    const currentRegion = typeof window !== "undefined" ? localStorage.getItem("tutorjammu_region") : null;
    if (!currentRegion) {
      router.push(`/?returnUrl=${encodeURIComponent(window.location.pathname + window.location.search)}`);
    }
  }, [router]);

  // Fetch requirement if editing
  useEffect(() => {
    if (initialized || !userProfile) return;

    const fetchRequirement = async () => {
      if (editId && user) {
        const existing = await getRequirementById(editId);
        
        // Security Check: Only allow editing if the user owns the requirement
        if (existing && existing.userId === user.uid) {
          setForm({
            name: existing.name || "",
            gender: existing.gender || "",
            class: existing.studentClass || existing.class || "",
            subject: existing.subject || "",
            area: existing.area || "",
            budget: existing.budget || "",
            category: existing.category || "academic",
            mode: existing.mode || "Offline",
          });
          setIsEditing(true);
        } else if (existing) {
          // If lead exists but belongs to someone else
          console.error("Unauthorized edit attempt");
          router.push("/profile");
        }
      } else if (userProfile?.name) {
        setForm((prev) => ({ ...prev, name: userProfile.name }));
      }
      setInitialized(true);
    };
    fetchRequirement();
  }, [editId, user, userProfile, router, initialized]);

  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  };

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = "Name is required";
    if (!form.gender) errs.gender = "Select student gender";
    if (form.category === "academic") {
      if (!form.class) errs.class = "Select a class";
    }
    if (!form.subject) errs.subject = "Select a " + (form.category === "academic" ? "subject" : "skill");
    if (!form.area) errs.area = "Select your area";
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
        studentClass: form.class,
        userId: user?.uid || null,
        region: localStorage.getItem("tutorjammu_region"),
      };
      
      if (isEditing) {
        await updateRequirement(editId, data);
      } else {
        const docId = await addRequirement(data);
        await createAdminNotification(
          "lead_posted",
          `New Requirement: ${form.name} posted a requirement for ${form.subject}.`,
          { leadId: docId, name: form.name, subject: form.subject }
        );
      }
      
      setShowSuccess(true);
      if (!isEditing) {
        setForm({ name: "", gender: "", class: "", subject: "", area: "", budget: "", category: "academic", mode: "Offline" });
      }
    } catch (e) {
      console.error("Submission error:", e);
      setShowSuccess(true); // Still show success or handle error better
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10 sm:py-16">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-orange-100 text-orange-700 rounded-full text-sm font-medium mb-4">
            {isEditing ? "✏️ Keep your requirement updated" : "📢 Let tutors come to you"}
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900">
            {isEditing ? "Edit Your Requirement" : "Post Your Requirement"}
          </h1>
          <p className="mt-3 text-gray-500 text-lg">
            {isEditing 
              ? "Update your details to get the most relevant tutor matches"
              : "Tell us what you need, and we'll connect you with the right tutor"}
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sm:p-8 space-y-6">
          {/* Name */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Student / Parent Name *</label>
            <input type="text" name="name" value={form.name} onChange={handleChange} placeholder="Your name"
              className={`w-full px-4 py-3 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary ${errors.name ? "border-red-300" : "border-gray-200"}`} />
            {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name}</p>}
          </div>

          {/* Gender */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Student Gender *</label>
            <div className="flex gap-4">
              {["Boy", "Girl", "Other"].map((g) => (
                <label key={g} className={`flex-1 flex items-center justify-center py-3 border rounded-xl cursor-pointer transition-all ${
                  form.gender === g ? "bg-orange-50 border-orange-500 text-orange-700 font-bold" : "border-gray-200 text-gray-500 hover:border-orange-200"
                }`}>
                  <input type="radio" name="gender" value={g} checked={form.gender === g} onChange={handleChange} className="hidden" />
                  {g}
                </label>
              ))}
            </div>
            {errors.gender && <p className="mt-1 text-xs text-red-500">{errors.gender}</p>}
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Category *</label>
            <div className="flex gap-4">
              {[
                { id: "academic", label: "Academic", icon: "📚" },
                { id: "skill", label: "Skill / Hobby", icon: "🎨" }
              ].map((cat) => (
                <label key={cat.id} className={`flex-1 flex flex-col items-center justify-center py-4 border rounded-xl cursor-pointer transition-all ${
                  form.category === cat.id ? "bg-orange-50 border-orange-500 text-orange-700 font-bold shadow-sm" : "border-gray-200 text-gray-500 hover:border-orange-200"
                }`}>
                  <input type="radio" name="category" value={cat.id} checked={form.category === cat.id} onChange={handleChange} className="hidden" />
                  <span className="text-2xl mb-1">{cat.icon}</span>
                  <span className="text-xs sm:text-sm">{cat.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Mode */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Learning Mode *</label>
            <div className="flex gap-3">
              {["Offline", "Online", "Both"].map((m) => (
                <label key={m} className={`flex-1 flex items-center justify-center py-3 border rounded-xl cursor-pointer transition-all ${
                  form.mode === m ? "bg-orange-50 border-orange-500 text-orange-700 font-bold shadow-sm" : "border-gray-200 text-gray-500 hover:border-orange-200"
                }`}>
                  <input type="radio" name="mode" value={m} checked={form.mode === m} onChange={handleChange} className="hidden" />
                  <span className="text-sm">{m}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Class (Academic Only) */}
          {form.category === "academic" && (
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Class *</label>
              <select name="class" value={form.class} onChange={handleChange}
                className={`w-full px-4 py-3 border rounded-xl text-sm appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary ${errors.class ? "border-red-300" : "border-gray-200"}`}>
                <option value="">Select class</option>
                {CLASSES.map((c) => (<option key={c} value={c}>{c.includes("Pre") ? c : `Class ${c}`}</option>))}
              </select>
              {errors.class && <p className="mt-1 text-xs text-red-500">{errors.class}</p>}
            </div>
          )}

          {/* Subject / Skill */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              {form.category === "academic" ? "Subject" : "Skill"} *
            </label>
            <input 
              type="text" 
              name="subject" 
              list="options-list"
              value={form.subject} 
              onChange={handleChange} 
              placeholder={form.category === "academic" ? "e.g. Mathematics, French" : "e.g. Baking, Guitar"}
              className={`w-full px-4 py-3 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary ${errors.subject ? "border-red-300" : "border-gray-200"}`} 
            />
            <datalist id="options-list">
              {(form.category === "academic" ? SUBJECTS : SKILLS).map((s) => (
                <option key={s} value={s} />
              ))}
            </datalist>
            {errors.subject && <p className="mt-1 text-xs text-red-500">{errors.subject}</p>}
          </div>

          {/* Area */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Your Area *</label>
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

          {/* Budget */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Budget (optional)</label>
            <input type="text" name="budget" value={form.budget} onChange={handleChange} placeholder="e.g. ₹2000/month"
              className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
          </div>


          {/* Submit */}
          <button type="submit" disabled={loading}
            className="w-full py-3.5 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-bold rounded-xl shadow-lg shadow-orange-200 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed">
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin w-5 h-5" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                {isEditing ? "Updating..." : "Posting..."}
              </span>
            ) : (isEditing ? "Update Requirement" : "Post Requirement")}
          </button>

          {/* Privacy note */}
          <p className="text-xs text-gray-400 text-center">
            Your information is handled by our team. We&apos;ll contact you to set up a demo class.
          </p>
        </form>
      </div>

      <SuccessModal isOpen={showSuccess} onClose={() => setShowSuccess(false)}
        title={isEditing ? "Requirement Updated!" : "Requirement Posted!"} 
        message={isEditing 
          ? "Your requirement has been updated successfully."
          : "Your tuition requirement has been posted successfully. Relevant tutors in your area will be able to see and contact you."} />
    </div>
  );
}

export default function PostRequirementPage() {
  return (
    <ProtectedRoute requiredRole="student">
      <PostRequirementForm />
    </ProtectedRoute>
  );
}
