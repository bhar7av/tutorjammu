"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthContext";
import { saveUserProfile } from "@/lib/firebase";
import SuccessModal from "@/components/SuccessModal";
import ProtectedRoute from "@/components/ProtectedRoute";
import PaymentModal from "@/components/PaymentModal";

function ProfileForm() {
  const { user, userProfile, refreshProfile } = useAuth();
  const router = useRouter();

  const [form, setForm] = useState({ name: "", role: "", phone: "", whatsapp: "", area: "", grade: "", subjectsOfInterest: "" });
  const [initialized, setInitialized] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [error, setError] = useState("");
  const [requirements, setRequirements] = useState([]);
  const [reqLoading, setReqLoading] = useState(false);
  const [interestedCount, setInterestedCount] = useState(0);
  const [tutorData, setTutorData] = useState(null);
  const [directAssignments, setDirectAssignments] = useState([]);
  const [allTutorAssignments, setAllTutorAssignments] = useState([]);
  const [markedTodaySet, setMarkedTodaySet] = useState(new Set());
  const [markingAttendance, setMarkingAttendance] = useState({});
  const [paymentModal, setPaymentModal] = useState({
    isOpen: false,
    amount: 0,
    reqId: "",
    type: "",
    tutorName: "",
  });

  const fetchRequirements = useCallback(async () => {
    setReqLoading(true);
    try {
      const { getUserRequirements, getStudentDemoRequests } = await import("@/lib/firebase");
      
      if (userProfile?.role === "student") {
        const reqs = await getUserRequirements(user.uid);
        const demos = await getStudentDemoRequests(user.uid);
        
        const combined = [
          ...reqs.map(r => ({ ...r, _type: "lead" })),
          ...demos.map(d => ({ ...d, _type: "demo" }))
        ].sort((a, b) => {
          if (!a.createdAt) return 1;
          if (!b.createdAt) return -1;
          return new Date(b.createdAt) - new Date(a.createdAt);
        });
        
        setRequirements(combined);
      } else if (userProfile?.role === "tutor") {
        const {
          getTutorByUserId, getRequirements,
          getTutorDirectAssignments, getTutorAssignments,
          getAttendanceForTutor,
        } = await import("@/lib/firebase");
        const tutor = await getTutorByUserId(user.uid);
        setTutorData(tutor);

        // Interested leads count
        const allLeads = await getRequirements(true);
        const myInterest = allLeads.filter(l => l.interestedTutors?.includes(user.uid));
        setInterestedCount(myInterest.length);

        // All assignments: direct + leads + demos
        const [directAssigns, leadDemoAssigns] = await Promise.all([
          getTutorDirectAssignments(user.uid),
          getTutorAssignments(user.uid),
        ]);
        setDirectAssignments(directAssigns);

        const today = new Date().toLocaleDateString("en-CA");
        const normalized = [
          ...directAssigns.map(a => ({
            id: a.id, type: "direct",
            studentName: a.studentName, studentId: a.studentId,
            studentEmail: a.studentEmail, studentPhone: a.studentPhone,
            subject: a.subject, monthlyFee: a.monthlyFee, createdAt: a.createdAt,
            daysPerWeek: a.daysPerWeek, scheduleDays: a.scheduleDays,
            timing: a.timing, planSubjects: a.planSubjects, planNotes: a.planNotes,
          })),
          ...leadDemoAssigns.map(a => ({
            id: a.id, type: a.type,
            studentName: a.type === "lead" ? a.name : a.studentName,
            studentId: a.type === "lead" ? a.userId : a.studentId,
            studentPhone: a.type === "lead" ? a.phone : a.studentPhone,
            studentEmail: a.type === "lead" ? null : a.studentEmail,
            subject: a.subject, monthlyFee: a.monthlyFee, area: a.area,
            createdAt: a.createdAt?.toDate?.()?.toISOString?.() || null,
          })),
        ];
        setAllTutorAssignments(normalized);

        // Which assignments are already marked today?
        const attRecords = await getAttendanceForTutor(user.uid);
        const todaySet = new Set(
          attRecords.filter(r => r.date === today).map(r => r.assignmentId)
        );
        setMarkedTodaySet(todaySet);
      }
    } catch (err) {
      console.error("Failed to fetch profile data:", err);
    }
    setReqLoading(false);
  }, [user, userProfile]);

  useEffect(() => {
    if (userProfile && !initialized) {
      setTimeout(() => {
        setForm({
          name: userProfile.name || "",
          role: userProfile.role || "student",
          phone: userProfile.phone || "",
          whatsapp: userProfile.whatsapp || "",
          area: userProfile.area || "",
          grade: userProfile.grade || "",
          subjectsOfInterest: userProfile.subjectsOfInterest || "",
        });

        if (user?.uid) {
          fetchRequirements();
        }
        setInitialized(true);
      }, 0);
    }
  }, [userProfile, user, fetchRequirements, initialized]);

  const handleMarkAttendance = async (assignment) => {
    const today = new Date().toLocaleDateString("en-CA");
    setMarkingAttendance(prev => ({ ...prev, [assignment.id]: true }));
    try {
      const { markAttendance } = await import("@/lib/firebase");
      await markAttendance({
        tutorUserId: user.uid,
        tutorName: tutorData?.name || userProfile?.name || "Tutor",
        assignmentId: assignment.id,
        assignmentType: assignment.type,
        studentId: assignment.studentId || "",
        studentName: assignment.studentName || "Student",
        date: today,
      });
      setMarkedTodaySet(prev => new Set([...prev, assignment.id]));
    } catch (err) {
      console.error("Failed to mark attendance:", err);
      alert("Failed to mark attendance. Please try again.");
    }
    setMarkingAttendance(prev => ({ ...prev, [assignment.id]: false }));
  };

  const handleDeleteRequirement = async (reqId, type = "lead") => {
    if (!confirm(`Are you sure you want to delete this ${type}?`)) return;
    try {
      if (type === "demo") {
        const { deleteDemoRequest } = await import("@/lib/firebase");
        await deleteDemoRequest(reqId);
      } else {
        const { deleteRequirement } = await import("@/lib/firebase");
        await deleteRequirement(reqId);
      }
      setRequirements(requirements.filter(r => r.id !== reqId));
    } catch (err) {
      alert("Failed to delete.");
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
          phone: form.phone,
          whatsapp: form.whatsapp,
          area: form.area,
          grade: form.grade,
          subjectsOfInterest: form.subjectsOfInterest,
        });
        
        await refreshProfile();
        alert("Your request to change role to " + (form.role === 'tutor' ? 'Tutor' : 'Student') + " has been sent to admin for approval.");
        setShowSuccess(true);
      } else {
        await saveUserProfile(user.uid, {
          name: form.name.trim(),
          email: user.email,
          role: form.role,
          phone: form.phone,
          whatsapp: form.whatsapp,
          area: form.area,
          grade: form.grade,
          subjectsOfInterest: form.subjectsOfInterest,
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

                {form.role === "student" && (
                  <div className="space-y-4 pt-2 border-t border-gray-100">
                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1 ml-1">Phone</label>
                      <input type="tel" name="phone" value={form.phone} onChange={handleChange} className="w-full px-4 py-2.5 bg-gray-50 border-none rounded-xl text-sm font-semibold focus:ring-2 focus:ring-primary transition-all" />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1 ml-1">WhatsApp</label>
                      <input type="tel" name="whatsapp" value={form.whatsapp} onChange={handleChange} className="w-full px-4 py-2.5 bg-gray-50 border-none rounded-xl text-sm font-semibold focus:ring-2 focus:ring-primary transition-all" />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1 ml-1">Area / Location</label>
                      <input type="text" name="area" value={form.area} onChange={handleChange} className="w-full px-4 py-2.5 bg-gray-50 border-none rounded-xl text-sm font-semibold focus:ring-2 focus:ring-primary transition-all" />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1 ml-1">Grade / Class</label>
                      <input type="text" name="grade" value={form.grade} onChange={handleChange} placeholder="e.g. Class 10" className="w-full px-4 py-2.5 bg-gray-50 border-none rounded-xl text-sm font-semibold focus:ring-2 focus:ring-primary transition-all" />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1 ml-1">Subjects</label>
                      <input type="text" name="subjectsOfInterest" value={form.subjectsOfInterest} onChange={handleChange} placeholder="e.g. Math, Science" className="w-full px-4 py-2.5 bg-gray-50 border-none rounded-xl text-sm font-semibold focus:ring-2 focus:ring-primary transition-all" />
                    </div>
                  </div>
                )}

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
                            <div className="flex items-center gap-3 mb-2 flex-wrap">
                              <span className="px-3 py-1 bg-purple-50 text-purple-600 text-[10px] font-bold uppercase rounded-full">
                                {req._type === "demo" ? "Demo Request" : "Requirement"}
                              </span>
                              <span className="px-3 py-1 bg-indigo-50 text-primary text-[10px] font-bold uppercase rounded-full">
                                {req.subject}
                              </span>
                              {req.studentClass && (
                                <span className="px-3 py-1 bg-orange-50 text-orange-600 text-[10px] font-bold uppercase rounded-full">
                                  Class {req.studentClass}
                                </span>
                              )}
                              <span className={`px-3 py-1 text-[10px] font-bold uppercase rounded-full ${
                                req.status === "closed" ? "bg-red-50 text-red-600" : 
                                req.status === "assigned" ? "bg-green-50 text-green-600" :
                                "bg-yellow-50 text-yellow-600"
                              }`}>
                                {req.status === "closed" ? "Closed" : req.status === "assigned" ? "Assigned" : "Open/Pending"}
                              </span>
                            </div>
                            <h4 className="text-lg font-bold text-gray-900 group-hover:text-primary transition-colors">
                              {req._type === "demo" ? `Demo with ${req.tutorName}` : (req.title || `Tutor needed for ${req.subject}`)}
                            </h4>
                            <p className="text-sm text-gray-500 mt-1 line-clamp-2">{req.description || req.message || "No message provided."}</p>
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
                            
                            {/* Payment Section */}
                            {req.status === "assigned" && req.monthlyFee && (
                              <div className="mt-4 p-4 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl border border-indigo-100 flex items-center justify-between gap-4 flex-wrap">
                                <div>
                                  <div className="text-[10px] font-black text-indigo-500 uppercase tracking-widest mb-0.5">Assigned Tutor</div>
                                  <div className="font-bold text-gray-900">{req.tutorName || "Tutor Assigned"}</div>
                                  {req.nextDueDate && (
                                    <div className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                                      <svg className="w-3.5 h-3.5 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                      Next Due: <span className="font-semibold text-gray-800">{new Date(req.nextDueDate).toLocaleDateString()}</span>
                                    </div>
                                  )}
                                </div>
                                
                                <button
                                  onClick={() => setPaymentModal({
                                    isOpen: true,
                                    amount: req.monthlyFee,
                                    reqId: req.id,
                                    type: req._type,
                                    tutorName: req.tutorName || "Tutor"
                                  })}
                                  className="px-5 py-2.5 bg-primary text-white text-sm font-bold rounded-xl hover:bg-primary-dark transition-all flex items-center gap-2 shadow-md shadow-primary/20"
                                >
                                  Pay ₹{req.monthlyFee}
                                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                                </button>
                              </div>
                            )}
                          </div>
                          <div className="flex flex-col gap-2">
                            {req._type === "lead" && (
                              <>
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
                              </>
                            )}
                            <button
                              onClick={() => handleDeleteRequirement(req.id, req._type)}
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

                {/* All Assigned Students Section */}
                {allTutorAssignments.length > 0 && (
                  <div className="mt-8 text-left">
                    <h3 className="text-lg font-black text-gray-900 mb-4 flex items-center gap-2">
                      <span className="w-8 h-8 bg-rose-100 text-rose-600 rounded-xl flex items-center justify-center text-base">🎓</span>
                      My Students
                      <span className="ml-auto text-xs font-bold text-gray-400 bg-gray-100 px-2 py-1 rounded-full">{allTutorAssignments.length} assigned</span>
                    </h3>
                    <div className="space-y-4">
                      {allTutorAssignments.map(a => {
                        const alreadyMarked = markedTodaySet.has(a.id);
                        const isMarking = markingAttendance[a.id];
                        const typeLabel = a.type === "direct" ? "Direct" : a.type === "lead" ? "Lead" : "Demo";
                        const typeColor = a.type === "direct" ? "bg-rose-100 text-rose-600" : a.type === "lead" ? "bg-blue-100 text-blue-600" : "bg-purple-100 text-purple-600";
                        return (
                          <div key={a.id} className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
                            {/* Student Info */}
                            <div className="p-5 border-b border-gray-50">
                              <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center font-black text-xl shrink-0">
                                  {a.studentName?.[0]?.toUpperCase() || "S"}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2 flex-wrap mb-0.5">
                                    <span className="font-black text-gray-900 text-lg">{a.studentName}</span>
                                    <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${typeColor}`}>{typeLabel}</span>
                                  </div>
                                  {a.studentEmail && <div className="text-sm text-gray-500">{a.studentEmail}</div>}
                                  {a.studentPhone && <div className="text-sm text-gray-500 font-mono">{a.studentPhone}</div>}
                                  {a.subject && <div className="text-xs text-primary font-bold mt-0.5">{a.subject}</div>}
                                </div>
                                <div className="shrink-0 text-right">
                                  {a.monthlyFee && (
                                    <div className="text-lg font-black text-green-600">₹{a.monthlyFee}<span className="text-xs font-bold text-gray-400">/mo</span></div>
                                  )}
                                  <div className="text-xs text-gray-400 mt-0.5">
                                    Since {a.createdAt ? new Date(a.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "N/A"}
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Teaching Plan (direct only) */}
                            {a.type === "direct" && (a.daysPerWeek || a.timing || a.scheduleDays || a.planNotes || a.planSubjects) && (
                              <div className="px-5 pt-4 pb-2">
                                <div className="text-xs font-black text-blue-600 uppercase tracking-widest mb-3 flex items-center gap-1.5"><span>📋</span> Teaching Plan</div>
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-3">
                                  {a.daysPerWeek && <div className="bg-blue-50 rounded-xl p-3"><div className="text-[10px] font-black text-blue-500 uppercase tracking-widest mb-0.5">Days / Week</div><div className="text-base font-black text-gray-900">{a.daysPerWeek} <span className="text-xs font-bold text-gray-500">days</span></div></div>}
                                  {a.scheduleDays && <div className="bg-blue-50 rounded-xl p-3"><div className="text-[10px] font-black text-blue-500 uppercase tracking-widest mb-0.5">Schedule</div><div className="text-sm font-bold text-gray-900">{a.scheduleDays}</div></div>}
                                  {a.timing && <div className="bg-blue-50 rounded-xl p-3"><div className="text-[10px] font-black text-blue-500 uppercase tracking-widest mb-0.5">Timing</div><div className="text-sm font-bold text-gray-900">{a.timing}</div></div>}
                                  {a.planSubjects && <div className="bg-blue-50 rounded-xl p-3"><div className="text-[10px] font-black text-blue-500 uppercase tracking-widest mb-0.5">Subjects</div><div className="text-sm font-bold text-gray-900">{a.planSubjects}</div></div>}
                                </div>
                                {a.planNotes && <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-3 mb-3"><div className="text-[10px] font-black text-indigo-500 uppercase tracking-widest mb-1">📝 Notes from Admin</div><div className="text-sm text-gray-700">{a.planNotes}</div></div>}
                              </div>
                            )}

                            {/* Attendance Section */}
                            <div className="px-5 py-4 bg-gray-50/60 border-t border-gray-100">
                              <div className="flex items-center justify-between gap-3 flex-wrap">
                                <div>
                                  <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">📅 Attendance</div>
                                  <div className="text-xs text-gray-500">
                                    {alreadyMarked ? "✅ Marked present today" : "Not marked for today yet"}
                                  </div>
                                </div>
                                <button
                                  onClick={() => handleMarkAttendance(a)}
                                  disabled={alreadyMarked || isMarking}
                                  className={`px-4 py-2 text-xs font-black rounded-xl transition-all flex items-center gap-2 ${
                                    alreadyMarked
                                      ? "bg-green-100 text-green-700 cursor-default"
                                      : isMarking
                                      ? "bg-gray-100 text-gray-400 cursor-wait"
                                      : "bg-primary text-white hover:bg-primary-dark shadow-sm shadow-primary/20 hover:shadow-md"
                                  }`}
                                >
                                  {alreadyMarked ? "✅ Present Today" : isMarking ? "Marking..." : "Mark Present Today"}
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {allTutorAssignments.length === 0 && !reqLoading && (
                  <div className="mt-8 bg-white rounded-2xl border-2 border-dashed border-gray-100 p-8 text-center text-gray-400">
                    <div className="text-3xl mb-2">🎓</div>
                    <p className="text-sm font-medium">No students assigned yet.</p>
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
        title="Success!"
        message="Your action was completed successfully."
      />
      
      <PaymentModal
        isOpen={paymentModal.isOpen}
        amount={paymentModal.amount}
        reqId={paymentModal.reqId}
        type={paymentModal.type}
        tutorName={paymentModal.tutorName}
        onClose={() => setPaymentModal({ ...paymentModal, isOpen: false })}
        onSuccess={() => {
          setPaymentModal({ ...paymentModal, isOpen: false });
          fetchRequirements();
          setTimeout(() => alert("Payment successful! Your class has been unlocked."), 500);
        }}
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
