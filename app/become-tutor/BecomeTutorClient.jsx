"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { AREAS, SUBJECTS, CLASSES, SKILLS, EXPERIENCE_OPTIONS } from "@/lib/constants";
import { addTutor, createAdminNotification } from "@/lib/firebase";
import SuccessModal from "@/components/SuccessModal";
import ProtectedRoute from "@/components/ProtectedRoute";
import { useAuth } from "@/components/AuthContext";

function BecomeTutorForm() {
  const { user, userProfile, refreshProfile } = useAuth();
  const [form, setForm] = useState({
    name: "", subjects: [], classes: [], skills: [], area: "",
    phone: "", whatsapp: "", experience: "",
    qualification: "", gender: "", bio: "",
    category: "academic", // 'academic' or 'skill'
    mode: "Offline", // 'Offline', 'Online', 'Both'
  });
  const [isEditing, setIsEditing] = useState(false);
  const [sameAsPhone, setSameAsPhone] = useState(true);
  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [errors, setErrors] = useState({});
  const [initialized, setInitialized] = useState(false);
  const router = useRouter();

  // Enforce region selection
  useEffect(() => {
    const currentRegion = typeof window !== "undefined" ? localStorage.getItem("tutorjammu_region") : null;
    if (!currentRegion) {
      router.push(`/?returnUrl=${encodeURIComponent(window.location.pathname + window.location.search)}`);
    }
  }, [router]);

  // Pre-fill name from auth profile and fetch existing tutor data
  useEffect(() => {
    if (initialized || !userProfile) return;

    const fetchTutorData = async () => {
      if (user?.uid) {
        const { getTutorByUserId } = await import("@/lib/firebase");
        
        // Roles are now handled via admin approval in the profile page.
        // We just let them fill out the tutor details here.

        const existingTutor = await getTutorByUserId(user.uid);
        if (existingTutor) {
          setForm({
            name: existingTutor.name || "",
            subjects: existingTutor.subjects || [],
            classes: existingTutor.classes || [],
            skills: existingTutor.skills || [],
            area: existingTutor.area || "",
            phone: existingTutor.phone || "",
            whatsapp: existingTutor.whatsapp || "",
            experience: existingTutor.experience || "",
            qualification: existingTutor.qualification || "",
            gender: existingTutor.gender || "",
            bio: existingTutor.bio || "",
            category: existingTutor.category || "academic",
            mode: existingTutor.mode || "Offline",
          });
          setSameAsPhone(existingTutor.whatsapp === existingTutor.phone);
          setIsEditing(true);
        } else if (userProfile?.name) {
          setForm((prev) => ({ ...prev, name: userProfile.name }));
        }
        setInitialized(true);
      }
    };
    fetchTutorData();
  }, [userProfile, user, initialized]);


  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  };

  const toggleSubject = (subject) => {
    const updated = form.subjects.includes(subject)
      ? form.subjects.filter((s) => s !== subject)
      : [...form.subjects, subject];
    setForm({ ...form, subjects: updated });
    setErrors({ ...errors, subjects: "" });
  };

  const toggleSkill = (skill) => {
    const updated = form.skills.includes(skill)
      ? form.skills.filter((s) => s !== skill)
      : [...form.skills, skill];
    setForm({ ...form, skills: updated });
    setErrors({ ...errors, skills: "" });
  };

  const toggleClass = (cls) => {
    const updated = form.classes.includes(cls)
      ? form.classes.filter((c) => c !== cls)
      : [...form.classes, cls];
    setForm({ ...form, classes: updated });
    setErrors({ ...errors, classes: "" });
  };

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = "Name is required";
    if (form.category === "academic") {
      if (form.subjects.length === 0) errs.subjects = "Select at least one subject";
      if (form.classes.length === 0) errs.classes = "Select at least one class";
    } else {
      if (form.skills.length === 0) errs.skills = "Select at least one skill";
    }
    if (!form.area) errs.area = "Select your area";
    if (!form.phone.trim()) errs.phone = "Phone number is required";
    else if (!/^\d{10}$/.test(form.phone.trim())) errs.phone = "Enter a valid 10-digit number";
    if (!form.experience) errs.experience = "Select your experience";
    if (!form.qualification.trim()) errs.qualification = "Qualification is required";
    if (!form.gender) errs.gender = "Select your gender";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const region = localStorage.getItem("tutorjammu_region");
      const data = {
        ...form,
        whatsapp: sameAsPhone ? form.phone : form.whatsapp,
        userId: user?.uid || null,
        region,
      };
      await addTutor(data);
      if (!isEditing) {
        await createAdminNotification(
          "tutor_interest",
          `New Tutor Registration: ${form.name} registered as a tutor.`,
          { tutorId: user?.uid, name: form.name }
        );
      }
      setShowSuccess(true);
      if (!isEditing) {
        setForm({ 
          name: "", subjects: [], classes: [], skills: [], area: "", 
          phone: "", whatsapp: "", experience: "", 
          qualification: "", gender: "", bio: "",
          category: "academic", mode: "Offline"
        });
      }
    } catch {
      setShowSuccess(true);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10 sm:py-16">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-indigo-100 text-primary-dark rounded-full text-sm font-medium mb-4">
            🎓 Join our growing community
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900">
            {isEditing ? "Update Tutor Profile" : "Become a Tutor"}
          </h1>
          <p className="mt-3 text-gray-500 text-lg">
            {isEditing 
              ? "Keep your information up to date to get better leads"
              : "List yourself and start receiving student leads from your area"}
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sm:p-8 space-y-6">
          {/* Name */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Full Name *</label>
            <input type="text" name="name" value={form.name} onChange={handleChange} placeholder="e.g. Rajesh Sharma"
              className={`w-full px-4 py-3 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary ${errors.name ? "border-red-300" : "border-gray-200"}`} />
            {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name}</p>}
          </div>

          {/* Bio */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Brief Bio / Teaching Style</label>
            <textarea 
              name="bio" 
              value={form.bio} 
              onChange={handleChange} 
              placeholder="Tell parents about your teaching experience, methods, and results..."
              rows={4}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary resize-none" 
            />
            <p className="mt-1.5 text-xs text-gray-400 italic">Mention your achievements or any specific teaching techniques you use.</p>
          </div>

          {/* Gender */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Gender *</label>
            <div className="flex gap-4">
              {["Male", "Female", "Other"].map((g) => (
                <label key={g} className={`flex-1 flex items-center justify-center py-3 border rounded-xl cursor-pointer transition-all ${
                  form.gender === g ? "bg-primary/5 border-primary text-primary font-bold" : "border-gray-200 text-gray-500 hover:border-primary-light"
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
            <label className="block text-sm font-semibold text-gray-700 mb-2">What do you want to teach? *</label>
            <div className="flex gap-4">
              {[
                { id: "academic", label: "Academic Subjects", icon: "📚" },
                { id: "skill", label: "Skills / Hobbies", icon: "🎨" }
              ].map((cat) => (
                <label key={cat.id} className={`flex-1 flex flex-col items-center justify-center py-4 border rounded-xl cursor-pointer transition-all ${
                  form.category === cat.id ? "bg-primary/5 border-primary text-primary font-bold shadow-sm" : "border-gray-200 text-gray-500 hover:border-primary-light"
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
            <label className="block text-sm font-semibold text-gray-700 mb-2">Teaching Mode *</label>
            <div className="flex gap-3">
              {["Offline", "Online", "Both"].map((m) => (
                <label key={m} className={`flex-1 flex items-center justify-center py-3 border rounded-xl cursor-pointer transition-all ${
                  form.mode === m ? "bg-primary/5 border-primary text-primary font-bold shadow-sm" : "border-gray-200 text-gray-500 hover:border-primary-light"
                }`}>
                  <input type="radio" name="mode" value={m} checked={form.mode === m} onChange={handleChange} className="hidden" />
                  <span className="text-sm">{m}</span>
                </label>
              ))}
            </div>
            <p className="mt-1.5 text-xs text-gray-400 italic">
              {form.mode === "Both" ? "You are available for both home and online classes." : `You prefer ${form.mode.toLowerCase()} teaching.`}
            </p>
          </div>

          {/* Subjects (Academic Only) */}
          {form.category === "academic" && (
            <>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Subjects You Teach *</label>
                <div className="flex flex-wrap gap-2 mb-4">
                  {SUBJECTS.map((s) => (
                    <button key={s} type="button" onClick={() => toggleSubject(s)}
                      className={`px-3.5 py-2 text-sm rounded-full border transition-all ${
                        form.subjects.includes(s)
                          ? "bg-primary text-white border-primary shadow-sm"
                          : "bg-white text-gray-600 border-gray-200 hover:border-primary-light"
                      }`}>
                      {s}
                    </button>
                  ))}
                </div>
                
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    id="custom-subject"
                    placeholder="Other subject (e.g. French, German)"
                    className="flex-1 px-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        const val = e.target.value.trim();
                        if (val && !form.subjects.includes(val)) {
                          toggleSubject(val);
                          e.target.value = "";
                        }
                      }
                    }}
                  />
                  <button 
                    type="button"
                    onClick={() => {
                      const input = document.getElementById("custom-subject");
                      const val = input.value.trim();
                      if (val && !form.subjects.includes(val)) {
                        toggleSubject(val);
                        input.value = "";
                      }
                    }}
                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-xl text-sm font-bold hover:bg-gray-200 transition-colors"
                  >
                    Add
                  </button>
                </div>
                {errors.subjects && <p className="mt-1 text-xs text-red-500">{errors.subjects}</p>}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Classes *</label>
                <div className="flex flex-wrap gap-2">
                  {CLASSES.map((c) => (
                    <button key={c} type="button" onClick={() => toggleClass(c)}
                      className={`px-4 py-2 text-sm rounded-full border transition-all ${
                        form.classes.includes(c)
                          ? "bg-orange-500 text-white border-orange-500 shadow-sm"
                          : "bg-white text-gray-600 border-gray-200 hover:border-orange-300"
                      }`}>
                      {c.includes("Pre") ? c : `Class ${c}`}
                    </button>
                  ))}
                </div>
                {errors.classes && <p className="mt-1 text-xs text-red-500">{errors.classes}</p>}
              </div>
            </>
          )}

          {/* Skills (Skills Category Only) */}
          {form.category === "skill" && (
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Skills You Teach *</label>
              <div className="flex flex-wrap gap-2 mb-4">
                {SKILLS.map((s) => (
                  <button key={s} type="button" onClick={() => toggleSkill(s)}
                    className={`px-3.5 py-2 text-sm rounded-full border transition-all ${
                      form.skills.includes(s)
                        ? "bg-purple-600 text-white border-purple-600 shadow-sm"
                        : "bg-white text-gray-600 border-gray-200 hover:border-purple-300"
                    }`}>
                    {s}
                  </button>
                ))}
              </div>
              
              <div className="flex gap-2">
                <input 
                  type="text" 
                  id="custom-skill"
                  placeholder="Other skill (e.g. Calligraphy, Magic)"
                  className="flex-1 px-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      const val = e.target.value.trim();
                      if (val && !form.skills.includes(val)) {
                        toggleSkill(val);
                        e.target.value = "";
                      }
                    }
                  }}
                />
                <button 
                  type="button"
                  onClick={() => {
                    const input = document.getElementById("custom-skill");
                    const val = input.value.trim();
                    if (val && !form.skills.includes(val)) {
                      toggleSkill(val);
                      input.value = "";
                    }
                  }}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-xl text-sm font-bold hover:bg-gray-200 transition-colors"
                >
                  Add
                </button>
              </div>
              {errors.skills && <p className="mt-1 text-xs text-red-500">{errors.skills}</p>}
            </div>
          )}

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
              <label className="text-sm font-semibold text-gray-700">WhatsApp Number</label>
              <label className="flex items-center gap-1.5 text-sm text-gray-500 cursor-pointer">
                <input type="checkbox" checked={sameAsPhone} onChange={() => setSameAsPhone(!sameAsPhone)}
                  className="rounded border-gray-300 text-primary focus:ring-primary" />
                Same as phone
              </label>
            </div>
            {!sameAsPhone && (
              <input type="tel" name="whatsapp" value={form.whatsapp} onChange={handleChange} placeholder="WhatsApp number"
                className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
            )}
          </div>

          {/* Experience */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Experience *</label>
            <select name="experience" value={form.experience} onChange={handleChange}
              className={`w-full px-4 py-3 border rounded-xl text-sm appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary ${errors.experience ? "border-red-300" : "border-gray-200"}`}>
              <option value="">Select experience</option>
              {EXPERIENCE_OPTIONS.map((e) => (<option key={e} value={e}>{e}</option>))}
            </select>
            {errors.experience && <p className="mt-1 text-xs text-red-500">{errors.experience}</p>}
          </div>
          
          {/* Qualification */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Highest Qualification *</label>
            <input type="text" name="qualification" value={form.qualification} onChange={handleChange} 
              placeholder="e.g. M.Sc Physics, B.Tech, MA English"
              className={`w-full px-4 py-3 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary ${errors.qualification ? "border-red-300" : "border-gray-200"}`} />
            <p className="mt-1 text-xs text-red-500">{errors.qualification}</p>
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
                {isEditing ? "Updating..." : "Submitting..."}
              </span>
            ) : (isEditing ? "Update My Profile" : "Submit My Profile")}
          </button>
        </form>
      </div>

      <SuccessModal isOpen={showSuccess} onClose={() => setShowSuccess(false)}
        title="Profile Submitted!" 
        message="Your tutor profile has been submitted. To complete your verification, please share your Resume, Aadhaar Card, and Bank Details on WhatsApp."
        actionButton={
          (() => {
            const region = typeof window !== "undefined" ? localStorage.getItem("tutorjammu_region") : "jammu";
            const whatsappNumber = region === "kashmir" ? "916006907393" : "918493988985";
            return (
              <a
                href={`https://wa.me/${whatsappNumber}?text=Hi%2C%20I%20just%20registered%20as%20a%20tutor%20on%20Tutor%20Nest%20JK.%20I%20am%20sharing%20my%20documents%20for%20verification.`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 w-full px-6 py-3.5 bg-green-500 hover:bg-green-600 text-white font-bold rounded-xl shadow-lg shadow-green-200 hover:-translate-y-0.5 transition-all duration-200"
              >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 00-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
            </svg>
            Send Documents on WhatsApp
          </a>
            );
          })()
        }
      />
    </div>
  );
}

export default function BecomeTutorPage() {
  return (
    <ProtectedRoute>
      <BecomeTutorForm />
    </ProtectedRoute>
  );
}
