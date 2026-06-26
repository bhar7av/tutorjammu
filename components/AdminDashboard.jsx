"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthContext";
import {
  getTutors,
  getRequirements,
  verifyTutor,
  deleteTutor,
  deleteRequirement,
  getDemoRequests,
  updateDemoRequestStatus,
  deleteDemoRequest,
  assignTutorToLead,
  assignTutorToDemoRequest,
  getInterestedTutorDetails,
  getAdminNotifications,
  markNotificationRead,
  getAnnouncements,
  createAnnouncement,
  deleteAnnouncement,
  getRoleChangeRequests,
  approveRoleChange,
  rejectRoleChange,
  getAllUsers,
  adminCreateAssignment,
  getAdminAssignments,
  deleteAdminAssignment,
  updateAdminAssignment,
  blockUser,
  unblockUser,
  deleteUser,
  updateUserRole,
  db,
  collection,
  query,
  where,
  onSnapshot,
} from "@/lib/firebase";
import { DEMO_STATUSES } from "@/lib/constants";

function formatDate(dateStr) {
  if (!dateStr) return "N/A";
  return new Date(dateStr).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export default function AdminDashboard({ adminRegion, allowedEmails }) {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  
  const [activeTab, setActiveTab] = useState("demos");
  const [tutors, setTutors] = useState([]);
  const [leads, setLeads] = useState([]);
  const [demoRequests, setDemoRequests] = useState([]);
  const [adminAlerts, setAdminAlerts] = useState([]);
  const [roleRequests, setRoleRequests] = useState([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [expandedLead, setExpandedLead] = useState(null);
  const [interestedDetails, setInterestedDetails] = useState({});
  const [manualAssignState, setManualAssignState] = useState({});
  const [manualFeeState, setManualFeeState] = useState({});
  const [mapSearch, setMapSearch] = useState("");
  const [announcements, setAnnouncements] = useState([]);
  const [newAnnouncement, setNewAnnouncement] = useState({ title: "", message: "", target: "tutors" });
  const [isCreatingAnnouncement, setIsCreatingAnnouncement] = useState(false);
  const [users, setUsers] = useState([]);
  const [userSearch, setUserSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");

  // Direct assignment state
  const [adminAssignments, setAdminAssignments] = useState([]);
  const [directStudent, setDirectStudent] = useState(null);
  const [directTutor, setDirectTutor] = useState(null);
  const [directForm, setDirectForm] = useState({ subject: "", monthlyFee: "", notes: "" });
  const [directLoading, setDirectLoading] = useState(false);
  const [directSuccess, setDirectSuccess] = useState("");
  const [directStudentSearch, setDirectStudentSearch] = useState("");
  const [directTutorSearch, setDirectTutorSearch] = useState("");

  // Expanded row state
  const [expandedTutorId, setExpandedTutorId] = useState(null);
  const [expandedStudentId, setExpandedStudentId] = useState(null);

  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [attendanceSearch, setAttendanceSearch] = useState("");
  const [attendanceLoading, setAttendanceLoading] = useState(false);
  const [manualAttDate, setManualAttDate] = useState("");
  const [manualAttAssignId, setManualAttAssignId] = useState("");
  const [manualAttSaving, setManualAttSaving] = useState(false);
  const [attViewMode, setAttViewMode] = useState("table"); // "table" | "grouped"
  const [attDateFrom, setAttDateFrom] = useState("");
  const [attDateTo, setAttDateTo] = useState("");
  const [attTutorFilter, setAttTutorFilter] = useState("");
  const [expandedAttTutor, setExpandedAttTutor] = useState(null);

  // Plan editing state
  const [editingPlanId, setEditingPlanId] = useState(null);
  const [planForm, setPlanForm] = useState({ daysPerWeek: "", scheduleDays: "", timing: "", planSubjects: "", planNotes: "" });
  const [planSaving, setPlanSaving] = useState(false);

  // User Management Admin Actions
  const [createUserOpen, setCreateUserOpen] = useState(false);
  const [newUserForm, setNewUserForm] = useState({ name: "", email: "", password: "", role: "student" });
  const [userActionLoading, setUserActionLoading] = useState(false);
  
  const [resetPwdUser, setResetPwdUser] = useState(null);
  const [newPassword, setNewPassword] = useState("");
  const [resetPwdLoading, setResetPwdLoading] = useState(false);

  const fetchData = async () => {
    setDataLoading(true);
    try {
      const [fetchedTutors, fetchedLeads, fetchedAnnouncements, fetchedRoleRequests, fetchedUsers, fetchedAdminAssignments] = await Promise.all([
        getTutors({ region: adminRegion }),
        getRequirements(true, adminRegion),
        getAnnouncements(),
        getRoleChangeRequests(),
        getAllUsers(adminRegion),
        getAdminAssignments(adminRegion),
      ]);
      setTutors(fetchedTutors);
      setLeads(fetchedLeads);
      setAnnouncements(fetchedAnnouncements);
      setRoleRequests(fetchedRoleRequests);
      setUsers(fetchedUsers);
      setAdminAssignments(fetchedAdminAssignments);
    } catch (error) {
      console.error("Error fetching admin data:", error);
    }
    setTimeout(() => setDataLoading(false), 0);
  };

  const fetchAttendance = async () => {
    setAttendanceLoading(true);
    try {
      const { getAttendanceForAdmin: getAtt } = await import("@/lib/firebase");
      const records = await getAtt();
      
      // Filter attendance records to only include those for tutors in the current adminRegion
      const validTutorUserIds = new Set(tutors.map(t => t.userId));
      const filteredRecords = records.filter(r => validTutorUserIds.has(r.tutorUserId));
      
      setAttendanceRecords(filteredRecords);
    } catch (err) {
      console.error("Failed to load attendance:", err);
    }
    setAttendanceLoading(false);
  };

  useEffect(() => {
    if (!authLoading) {
      if (!user || !allowedEmails.includes(user.email)) {
        router.push("/admin");
      } else {
        setTimeout(() => fetchData(), 0);

        // Real-time listener for Demo Requests
        const qDemos = query(collection(db, "demoRequests"), where("region", "==", adminRegion));
        const unsubDemos = onSnapshot(qDemos, (snapshot) => {
          const docs = snapshot.docs.map(d => ({
            id: d.id,
            ...d.data(),
            createdAt: d.data().createdAt?.toDate?.()?.toISOString() || null,
          }));
          docs.sort((a, b) => {
            if (!a.createdAt) return 1;
            if (!b.createdAt) return -1;
            return new Date(b.createdAt) - new Date(a.createdAt);
          });
          setDemoRequests(docs);
        }, (error) => {
          console.error("Error fetching demo requests:", error);
        });

        // Real-time listener for Admin Notifications (Alerts)
        const unsubAlerts = onSnapshot(collection(db, "adminNotifications"), (snapshot) => {
          const docs = snapshot.docs.map(d => ({
            id: d.id,
            ...d.data(),
            createdAt: d.data().createdAt?.toDate?.()?.toISOString() || null,
          }));
          docs.sort((a, b) => {
            if (!a.createdAt) return 1;
            if (!b.createdAt) return -1;
            return new Date(b.createdAt) - new Date(a.createdAt);
          });
          setAdminAlerts(docs);
        }, (error) => {
          console.error("Error fetching admin alerts:", error);
        });

        return () => {
          unsubDemos();
          unsubAlerts();
        };
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, authLoading, router]);

  const handleVerify = async (id, currentStatus) => {
    if (confirm(`Are you sure you want to ${currentStatus ? "unverify" : "verify"} this tutor?`)) {
      await verifyTutor(id, !currentStatus);
      fetchData();
    }
  };

  const handleDeleteTutor = async (id) => {
    if (confirm("Are you sure you want to permanently delete this tutor?")) {
      await deleteTutor(id);
      fetchData();
    }
  };

  const handleDeleteStudent = async (id) => {
    if (confirm("Are you sure you want to permanently delete this student?")) {
      await deleteUser(id);
      fetchData();
    }
  };

  const handleDeleteLead = async (id) => {
    if (confirm("Are you sure you want to permanently delete this lead?")) {
      await deleteRequirement(id);
      fetchData();
    }
  };

  const handleDeleteDemo = async (id) => {
    if (confirm("Delete this demo request?")) {
      await deleteDemoRequest(id);
      fetchData();
    }
  };

  const handleDemoStatusChange = async (id, newStatus) => {
    await updateDemoRequestStatus(id, newStatus);
    setDemoRequests(prev => prev.map(d => d.id === id ? { ...d, status: newStatus } : d));
  };

  const handleAssignTutorToLead = async (leadId, tutorId, fee = null) => {
    if (confirm(`Assign this tutor to the lead${fee ? ` with a monthly fee of ₹${fee}` : ""}?`)) {
      await assignTutorToLead(leadId, tutorId, fee);
      fetchData();
    }
  };

  const handleAssignTutorToDemo = async (demoId, tutorId, fee = null) => {
    if (confirm(`Assign this tutor to the demo request${fee ? ` with a monthly fee of ₹${fee}` : ""}?`)) {
      await assignTutorToDemoRequest(demoId, tutorId, fee);
      fetchData();
    }
  };

  const loadInterestedTutors = async (leadId, tutorIds) => {
    if (interestedDetails[leadId]) {
      setExpandedLead(expandedLead === leadId ? null : leadId);
      return;
    }
    const details = await getInterestedTutorDetails(tutorIds);
    setInterestedDetails(prev => ({ ...prev, [leadId]: details }));
    setExpandedLead(leadId);
  };

  const handleMarkAlertRead = async (id) => {
    await markNotificationRead(id);
    setAdminAlerts(prev => prev.map(a => a.id === id ? { ...a, isRead: true } : a));
  };

  const handleCreateAnnouncement = async (e) => {
    e.preventDefault();
    if (!newAnnouncement.title || !newAnnouncement.message) return;
    setIsCreatingAnnouncement(true);
    try {
      await createAnnouncement(newAnnouncement.title, newAnnouncement.message, newAnnouncement.target);
      setNewAnnouncement({ title: "", message: "", target: "tutors" });
      const updated = await getAnnouncements();
      setAnnouncements(updated);
    } catch (err) {
      console.error(err);
      alert("Failed to create announcement");
    }
    setIsCreatingAnnouncement(false);
  };

  const handleDeleteAnnouncement = async (id) => {
    if (!window.confirm("Delete this announcement?")) return;
    try {
      await deleteAnnouncement(id);
      setAnnouncements(prev => prev.filter(a => a.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const handleApproveRole = async (id) => {
    if (!confirm("Approve this role change?")) return;
    try {
      await approveRoleChange(id);
      fetchData();
    } catch (err) {
      alert("Failed to approve");
    }
  };

  const handleRejectRole = async (id) => {
    if (!confirm("Reject this role change?")) return;
    try {
      await rejectRoleChange(id);
      fetchData();
    } catch (err) {
      alert("Failed to reject");
    }
  };

  const handleDirectAssign = async () => {
    if (!directStudent || !directTutor) return;
    if (!directForm.subject.trim()) {
      alert("Please enter a subject.");
      return;
    }
    setDirectLoading(true);
    setDirectSuccess("");
    try {
      const tutor = tutors.find(t => t.id === directTutor);
      const student = users.find(u => u.id === directStudent);
      await adminCreateAssignment({
        studentId: student.id,
        studentName: student.name || "Unknown Student",
        studentEmail: student.email || "",
        studentPhone: student.phone || "",
        tutorId: tutor.id,
        tutorUserId: tutor.userId || "",
        tutorName: tutor.name || "Unknown Tutor",
        tutorPhone: tutor.phone || "",
        subject: directForm.subject.trim(),
        monthlyFee: directForm.monthlyFee ? parseInt(directForm.monthlyFee, 10) : null,
        notes: directForm.notes.trim(),
        source: "direct",
        region: adminRegion,
      });
      setDirectSuccess(`✅ Successfully assigned ${tutor.name} to ${student.name} for ${directForm.subject}!`);
      setDirectForm({ subject: "", monthlyFee: "", notes: "" });
      setDirectStudent(null);
      setDirectTutor(null);
      fetchData();
    } catch (err) {
      console.error(err);
      alert("Failed to create assignment. Please try again.");
    }
    setDirectLoading(false);
  };

  const handleDeleteDirectAssignment = async (id) => {
    if (!confirm("Delete this direct assignment?")) return;
    try {
      await deleteAdminAssignment(id);
      setAdminAssignments(prev => prev.filter(a => a.id !== id));
    } catch (err) {
      alert("Failed to delete assignment.");
    }
  };

  const handleEditPlan = (assignment) => {
    if (editingPlanId === assignment.id) {
      setEditingPlanId(null);
      return;
    }
    setPlanForm({
      daysPerWeek: assignment.daysPerWeek || "",
      scheduleDays: assignment.scheduleDays || "",
      timing: assignment.timing || "",
      planSubjects: assignment.planSubjects || assignment.subject || "",
      planNotes: assignment.planNotes || "",
    });
    setEditingPlanId(assignment.id);
  };

  const handleSavePlan = async (id) => {
    setPlanSaving(true);
    try {
      await updateAdminAssignment(id, {
        daysPerWeek: planForm.daysPerWeek,
        scheduleDays: planForm.scheduleDays,
        timing: planForm.timing,
        planSubjects: planForm.planSubjects,
        planNotes: planForm.planNotes,
      });
      setAdminAssignments(prev => prev.map(a => a.id === id ? { ...a, ...planForm } : a));
      setEditingPlanId(null);
    } catch (err) {
      alert("Failed to save plan.");
    }
    setPlanSaving(false);
  };

  const handleBlockUser = async (userId, currentlyBlocked) => {
    const action = currentlyBlocked ? "unblock" : "block";
    if (!confirm(`Are you sure you want to ${action} this user?`)) return;
    try {
      if (currentlyBlocked) {
        await unblockUser(userId);
      } else {
        await blockUser(userId);
      }
      // Refresh users list to reflect new block status
      setUsers(prev => prev.map(u => u.userId === userId || u.id === userId ? { ...u, blocked: !currentlyBlocked } : u));
      setTutors(prev => prev.map(t => t.userId === userId ? { ...t, blocked: !currentlyBlocked } : t));
    } catch (err) {
      alert(`Failed to ${action} user.`);
    }
  };

  const handleUpdateUserRole = async (userId, currentRole) => {
    const newRole = currentRole === "tutor" ? "student" : "tutor";
    if (!confirm(`Are you sure you want to change this user's role to ${newRole.toUpperCase()}?`)) return;
    try {
      await updateUserRole(userId, newRole);
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, role: newRole } : u));
    } catch (err) {
      alert("Failed to update role.");
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    if (!newUserForm.name || !newUserForm.email || !newUserForm.password) return;
    setUserActionLoading(true);
    try {
      const token = await user.getIdToken();
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          action: "CREATE_USER",
          ...newUserForm,
          region: adminRegion
        })
      });
      const data = await res.json();
      if (res.ok) {
        alert("User created successfully!");
        setCreateUserOpen(false);
        setNewUserForm({ name: "", email: "", password: "", role: "student" });
        fetchData();
      } else {
        alert("Error: " + data.error);
      }
    } catch (err) {
      console.error(err);
      alert("Failed to create user.");
    }
    setUserActionLoading(false);
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!newPassword || !resetPwdUser) return;
    setResetPwdLoading(true);
    try {
      const token = await user.getIdToken();
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          action: "RESET_PASSWORD",
          uid: resetPwdUser,
          password: newPassword
        })
      });
      const data = await res.json();
      if (res.ok) {
        alert("Password reset successfully!");
        setResetPwdUser(null);
        setNewPassword("");
      } else {
        alert("Error: " + data.error);
      }
    } catch (err) {
      console.error(err);
      alert("Failed to reset password.");
    }
    setResetPwdLoading(false);
  };


  if (authLoading || (user && !allowedEmails.includes(user.email))) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-10 h-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  const pendingDemos = demoRequests.filter(d => d.status === "pending").length;
  const unreadAlerts = adminAlerts.filter(a => !a.isRead).length;

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col mb-8 gap-6">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900">Admin Dashboard</h1>
            <p className="text-gray-500 mt-1">Mediator Panel — Manage demo requests, leads & tutors</p>
          </div>
          
          <div className="flex gap-2 bg-white p-1 rounded-xl shadow-sm border border-gray-100 overflow-x-auto whitespace-nowrap no-scrollbar w-full">
            <button
              onClick={() => setActiveTab("demos")}
              className={`px-4 sm:px-6 py-2.5 rounded-lg text-sm font-bold transition-all relative ${
                activeTab === "demos"
                  ? "bg-primary text-white shadow-md shadow-primary/20"
                  : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              Demo Requests
              {pendingDemos > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white text-[10px] font-black rounded-full flex items-center justify-center">
                  {pendingDemos}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab("alerts")}
              className={`px-4 sm:px-6 py-2.5 rounded-lg text-sm font-bold transition-all relative ${
                activeTab === "alerts"
                  ? "bg-primary text-white shadow-md shadow-primary/20"
                  : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              🔔 Alerts
              {unreadAlerts > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white text-[10px] font-black rounded-full flex items-center justify-center">
                  {unreadAlerts}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab("announcements")}
              className={`px-4 sm:px-6 py-2.5 rounded-lg text-sm font-bold transition-all ${
                activeTab === "announcements"
                  ? "bg-primary text-white shadow-md shadow-primary/20"
                  : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              📢 Announcements
            </button>
            <button
              onClick={() => setActiveTab("role-requests")}
              className={`px-4 sm:px-6 py-2.5 rounded-lg text-sm font-bold transition-all relative ${
                activeTab === "role-requests"
                  ? "bg-primary text-white shadow-md shadow-primary/20"
                  : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              👤 Role Requests
              {roleRequests.filter(r => r.status === "pending").length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-orange-500 text-white text-[10px] font-black rounded-full flex items-center justify-center">
                  {roleRequests.filter(r => r.status === "pending").length}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab("leads")}
              className={`px-4 sm:px-6 py-2.5 rounded-lg text-sm font-bold transition-all ${
                activeTab === "leads"
                  ? "bg-primary text-white shadow-md shadow-primary/20"
                  : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              Leads ({leads.length})
            </button>
            <button
              onClick={() => setActiveTab("tutors")}
              className={`px-4 sm:px-6 py-2.5 rounded-lg text-sm font-bold transition-all ${
                activeTab === "tutors"
                  ? "bg-primary text-white shadow-md shadow-primary/20"
                  : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              Tutors ({tutors.length})
            </button>
            <button
              onClick={() => setActiveTab("analytics")}
              className={`px-4 sm:px-6 py-2.5 rounded-lg text-sm font-bold transition-all ${
                activeTab === "analytics"
                  ? "bg-primary text-white shadow-md shadow-primary/20"
                  : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              Analytics
            </button>
            <button
              onClick={() => setActiveTab("assignments")}
              className={`px-4 sm:px-6 py-2.5 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${
                activeTab === "assignments"
                  ? "bg-gradient-to-r from-green-500 to-green-600 text-white shadow-md shadow-green-200"
                  : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              🗺️ Assignments Map
            </button>
            <button
              onClick={() => setActiveTab("users")}
              className={`px-4 sm:px-6 py-2.5 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${
                activeTab === "users"
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-200"
                  : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              👥 All Users ({users.length})
            </button>
            <button
              onClick={() => setActiveTab("students")}
              className={`px-4 sm:px-6 py-2.5 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${
                activeTab === "students"
                  ? "bg-purple-600 text-white shadow-md shadow-purple-200"
                  : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              🎓 Students ({users.filter(u => u.role === "student").length})
            </button>
            <button
              onClick={() => { setActiveTab("attendance"); fetchAttendance(); }}
              className={`px-4 sm:px-6 py-2.5 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${
                activeTab === "attendance"
                  ? "bg-teal-600 text-white shadow-md shadow-teal-200"
                  : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              📅 Attendance
            </button>
            <button
              onClick={() => setActiveTab("direct-assign")}
              className={`px-4 sm:px-6 py-2.5 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${
                activeTab === "direct-assign"
                  ? "bg-gradient-to-r from-rose-500 to-pink-600 text-white shadow-md shadow-rose-200"
                  : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              🔗 Direct Assign
              {adminAssignments.length > 0 && (
                <span className="ml-1 px-1.5 py-0.5 bg-white/30 text-white text-[9px] font-black rounded-full">
                  {adminAssignments.length}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Stats Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-6 gap-4 mb-8">
          {[
            { label: "Demo Requests", value: demoRequests.length, icon: "📝", color: "purple" },
            { label: "Pending Demos", value: pendingDemos, icon: "⏳", color: "yellow" },
            { label: "Total Leads", value: leads.length, icon: "📢", color: "blue" },
            { label: "Total Tutors", value: tutors.length, icon: "👨‍🏫", color: "green" },
            { label: "Verified Tutors", value: tutors.filter(t => t.isVerified).length, icon: "✅", color: "emerald" },
            { label: "Direct Assigned", value: adminAssignments.length, icon: "🔗", color: "rose" },
          ].map((stat) => (
            <div key={stat.label} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
              <div className="text-2xl mb-1">{stat.icon}</div>
              <div className="text-2xl font-black text-gray-900">{stat.value}</div>
              <div className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Analytics Tab */}
        {activeTab === "analytics" && !dataLoading && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300 mb-10">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
                <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">📍 Demand Distribution</h3>
                <div className="space-y-4">
                  {Object.entries(leads.reduce((acc, l) => { acc[l.area] = (acc[l.area] || 0) + 1; return acc; }, {}))
                    .sort((a, b) => b[1] - a[1]).slice(0, 5)
                    .map(([area, count]) => (
                      <div key={area}>
                        <div className="flex justify-between items-center mb-1.5">
                          <span className="text-sm font-bold text-gray-700">{area}</span>
                          <span className="text-xs font-black text-primary bg-primary/10 px-2 py-0.5 rounded">{count} leads</span>
                        </div>
                        <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                          <div className="h-full bg-primary rounded-full transition-all duration-1000" style={{ width: `${(count / (leads.length || 1)) * 100}%` }} />
                        </div>
                      </div>
                    ))}
                </div>
              </div>
              <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
                <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">📚 Most Requested Subjects</h3>
                <div className="flex flex-wrap gap-3">
                  {Object.entries(leads.reduce((acc, l) => { acc[l.subject] = (acc[l.subject] || 0) + 1; return acc; }, {}))
                    .sort((a, b) => b[1] - a[1]).slice(0, 10)
                    .map(([subject, count], index) => (
                      <div key={subject} className="flex items-center gap-2 px-4 py-2 bg-gray-50 rounded-xl border border-gray-100">
                        <span className="text-lg font-bold text-primary-light">#{index + 1}</span>
                        <div>
                          <div className="text-sm font-bold text-gray-800">{subject}</div>
                          <div className="text-[10px] font-bold text-gray-400 uppercase">{count} Requests</div>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {dataLoading ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 flex justify-center">
             <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">

              {/* ─── ATTENDANCE TAB ─── */}
              {activeTab === "attendance" && (() => {
                const thisMonth = new Date().toISOString().slice(0, 7);
                const q = attendanceSearch.toLowerCase();
                const filtered = attendanceRecords.filter(r => {
                  const matchQ = !q || r.tutorName?.toLowerCase().includes(q) || r.studentName?.toLowerCase().includes(q) || r.date?.includes(q);
                  const matchFrom = !attDateFrom || r.date >= attDateFrom;
                  const matchTo = !attDateTo || r.date <= attDateTo;
                  const matchTutor = !attTutorFilter || r.tutorName === attTutorFilter;
                  return matchQ && matchFrom && matchTo && matchTutor;
                });
                const sortedFiltered = [...filtered].sort((a, b) => (b.date || "").localeCompare(a.date || ""));
                const thisMonthCount = attendanceRecords.filter(r => r.date?.startsWith(thisMonth)).length;
                const uniqueTutors = [...new Set(attendanceRecords.map(r => r.tutorName).filter(Boolean))];
                const groupedByTutor = uniqueTutors.map(name => ({
                  name,
                  records: sortedFiltered.filter(r => r.tutorName === name),
                  total: attendanceRecords.filter(r => r.tutorName === name).length,
                  thisMonth: attendanceRecords.filter(r => r.tutorName === name && r.date?.startsWith(thisMonth)).length,
                })).filter(g => g.records.length > 0).sort((a, b) => b.total - a.total);

                return (
                  <div className="p-6 space-y-6">
                    {/* Header */}
                    <div className="flex items-center justify-between flex-wrap gap-3">
                      <div>
                        <h2 className="text-xl font-black text-gray-900 flex items-center gap-2">📅 Tutor Attendance</h2>
                        <p className="text-xs text-gray-400 mt-0.5">Track and manage all tutor session attendance</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="flex bg-gray-100 rounded-lg p-0.5">
                          <button onClick={() => setAttViewMode("table")} className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${attViewMode === "table" ? "bg-white shadow text-teal-700" : "text-gray-500"}`}>📋 Table</button>
                          <button onClick={() => setAttViewMode("grouped")} className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${attViewMode === "grouped" ? "bg-white shadow text-teal-700" : "text-gray-500"}`}>👤 By Tutor</button>
                        </div>
                        <button onClick={fetchAttendance} className="px-4 py-2 bg-teal-600 text-white text-xs font-bold rounded-lg hover:bg-teal-700 transition-colors flex items-center gap-1.5">🔄 Refresh</button>
                      </div>
                    </div>

                    {/* Summary Stats */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {[
                        { label: "Total Sessions", value: attendanceRecords.length, icon: "📊", color: "teal" },
                        { label: "This Month", value: thisMonthCount, icon: "📆", color: "blue" },
                        { label: "Active Tutors", value: uniqueTutors.length, icon: "👨‍🏫", color: "purple" },
                        { label: "Showing", value: sortedFiltered.length, icon: "🔍", color: "gray" },
                      ].map(s => (
                        <div key={s.label} className={`bg-${s.color}-50 border border-${s.color}-100 rounded-2xl p-4 flex items-center gap-3`}>
                          <div className="text-2xl">{s.icon}</div>
                          <div>
                            <div className={`text-2xl font-black text-${s.color}-700`}>{s.value}</div>
                            <div className="text-[10px] font-bold text-gray-500 uppercase tracking-wide">{s.label}</div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Manual Entry Panel */}
                    <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5">
                      <div className="text-sm font-black text-amber-800 mb-4 flex items-center gap-2">✏️ Add Manual Attendance Entry</div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="space-y-1">
                          <label className="text-[10px] font-black text-amber-700 uppercase tracking-wider">Assignment</label>
                          <select
                            value={manualAttAssignId}
                            onChange={e => setManualAttAssignId(e.target.value)}
                            className="w-full px-3 py-2.5 text-xs font-semibold border border-amber-200 rounded-xl bg-white focus:ring-2 focus:ring-amber-400 focus:outline-none"
                          >
                            <option value="">— Select Assignment —</option>
                            {adminAssignments.map(a => (
                              <option key={a.id} value={a.id}>{a.tutorName} → {a.studentName} ({a.subject})</option>
                            ))}
                          </select>
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-black text-amber-700 uppercase tracking-wider">Date (past only)</label>
                          <input
                            type="date"
                            value={manualAttDate}
                            max={new Date().toLocaleDateString("en-CA")}
                            onChange={e => setManualAttDate(e.target.value)}
                            className="w-full px-3 py-2.5 text-xs font-semibold border border-amber-200 rounded-xl bg-white focus:ring-2 focus:ring-amber-400 focus:outline-none"
                          />
                        </div>
                        <div className="flex items-end">
                          <button
                            disabled={!manualAttAssignId || !manualAttDate || manualAttSaving}
                            onClick={async () => {
                              if (!manualAttAssignId || !manualAttDate) return;
                              setManualAttSaving(true);
                              try {
                                const assignment = adminAssignments.find(a => a.id === manualAttAssignId);
                                const { markAttendance } = await import("@/lib/firebase");
                                await markAttendance({
                                  tutorUserId: assignment.tutorUserId,
                                  tutorName: assignment.tutorName,
                                  assignmentId: assignment.id,
                                  assignmentType: "direct",
                                  studentId: assignment.studentId,
                                  studentName: assignment.studentName,
                                  date: manualAttDate,
                                });
                                setManualAttDate("");
                                setManualAttAssignId("");
                                await fetchAttendance();
                              } catch (err) { alert("Failed to add entry."); }
                              setManualAttSaving(false);
                            }}
                            className="w-full px-4 py-2.5 bg-amber-600 text-white text-xs font-bold rounded-xl hover:bg-amber-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                          >
                            {manualAttSaving ? (<><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Saving…</>) : "✅ Add Entry"}
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Filters Row */}
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                      <input
                        type="text"
                        placeholder="🔍 Search tutor or student…"
                        value={attendanceSearch}
                        onChange={e => setAttendanceSearch(e.target.value)}
                        className="sm:col-span-2 px-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-teal-400 focus:outline-none"
                      />
                      <input type="date" value={attDateFrom} onChange={e => setAttDateFrom(e.target.value)} className="px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-teal-400 focus:outline-none" title="From date" />
                      <input type="date" value={attDateTo} onChange={e => setAttDateTo(e.target.value)} className="px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-teal-400 focus:outline-none" title="To date" />
                    </div>
                    {(attendanceSearch || attDateFrom || attDateTo) && (
                      <button onClick={() => { setAttendanceSearch(""); setAttDateFrom(""); setAttDateTo(""); }} className="text-xs text-teal-600 font-bold hover:underline">✕ Clear filters</button>
                    )}

                    {/* Records */}
                    {attendanceLoading ? (
                      <div className="flex flex-col items-center justify-center py-16 gap-3">
                        <div className="w-10 h-10 border-4 border-teal-200 border-t-teal-600 rounded-full animate-spin" />
                        <p className="text-sm text-gray-400 font-medium">Loading attendance records…</p>
                      </div>
                    ) : sortedFiltered.length === 0 ? (
                      <div className="py-16 text-center">
                        <div className="text-5xl mb-3">📅</div>
                        <p className="text-sm font-semibold text-gray-500">{attendanceSearch || attDateFrom || attDateTo ? "No records match your filters." : "No attendance records yet."}</p>
                        <p className="text-xs text-gray-400 mt-1">Tutors mark attendance from their dashboard.</p>
                      </div>
                    ) : attViewMode === "grouped" ? (
                      <div className="space-y-3">
                        {groupedByTutor.map(g => (
                          <div key={g.name} className="border border-gray-200 rounded-2xl overflow-hidden">
                            <button
                              onClick={() => setExpandedAttTutor(expandedAttTutor === g.name ? null : g.name)}
                              className="w-full flex items-center justify-between px-5 py-4 bg-gray-50 hover:bg-teal-50 transition-colors"
                            >
                              <div className="flex items-center gap-3">
                                <div className="w-9 h-9 rounded-full bg-teal-100 flex items-center justify-center text-teal-700 font-black text-sm">{g.name?.[0]?.toUpperCase()}</div>
                                <div className="text-left">
                                  <div className="text-sm font-black text-gray-900">{g.name}</div>
                                  <div className="text-[11px] text-gray-400">{g.total} total sessions · {g.thisMonth} this month</div>
                                </div>
                              </div>
                              <div className="flex items-center gap-3">
                                <div className="flex gap-1.5">
                                  {g.records.slice(0, 5).map(r => (
                                    <span key={r.id} className="w-7 h-7 rounded-lg bg-teal-500 text-white text-[9px] font-black flex items-center justify-center" title={r.date}>
                                      {r.date?.slice(8)}
                                    </span>
                                  ))}
                                  {g.records.length > 5 && <span className="w-7 h-7 rounded-lg bg-gray-200 text-gray-500 text-[9px] font-black flex items-center justify-center">+{g.records.length - 5}</span>}
                                </div>
                                <span className="text-gray-400 text-sm">{expandedAttTutor === g.name ? "▲" : "▼"}</span>
                              </div>
                            </button>
                            {expandedAttTutor === g.name && (
                              <div className="divide-y divide-gray-100">
                                {g.records.map(r => (
                                  <div key={r.id} className="flex items-center justify-between px-5 py-3 hover:bg-gray-50">
                                    <div className="flex items-center gap-3">
                                      <span className="px-2.5 py-1 bg-teal-50 text-teal-700 text-xs font-black rounded-lg">{r.date ? new Date(r.date + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—"}</span>
                                      <span className="text-sm text-gray-700">{r.studentName}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                                        r.assignmentType === "direct" ? "bg-rose-100 text-rose-600" :
                                        r.assignmentType === "lead" ? "bg-blue-100 text-blue-600" :
                                        "bg-purple-100 text-purple-600"
                                      }`}>{r.assignmentType}</span>
                                      <span className="text-[11px] text-gray-400">{r.markedAt ? new Date(r.markedAt).toLocaleString("en-IN", { hour: "2-digit", minute: "2-digit" }) : ""}</span>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="rounded-2xl border border-gray-100 overflow-hidden">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="bg-gradient-to-r from-teal-50 to-gray-50 text-[10px] font-black text-gray-500 uppercase tracking-widest border-b border-gray-100">
                              <th className="px-5 py-3.5 text-left">📅 Date</th>
                              <th className="px-5 py-3.5 text-left">👨‍🏫 Tutor</th>
                              <th className="px-5 py-3.5 text-left">🎓 Student</th>
                              <th className="px-5 py-3.5 text-left">Type</th>
                              <th className="px-5 py-3.5 text-left">Marked At</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-50">
                            {sortedFiltered.map((r, idx) => (
                              <tr key={r.id} className={`hover:bg-teal-50/30 transition-colors ${idx % 2 === 0 ? "bg-white" : "bg-gray-50/30"}`}>
                                <td className="px-5 py-3.5">
                                  <span className="inline-flex items-center px-2.5 py-1 bg-teal-50 text-teal-700 text-xs font-black rounded-lg">
                                    {r.date ? new Date(r.date + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—"}
                                  </span>
                                </td>
                                <td className="px-5 py-3.5">
                                  <div className="flex items-center gap-2">
                                    <div className="w-7 h-7 rounded-full bg-teal-100 flex items-center justify-center text-teal-700 font-black text-xs shrink-0">{r.tutorName?.[0]?.toUpperCase()}</div>
                                    <span className="font-semibold text-gray-900">{r.tutorName}</span>
                                  </div>
                                </td>
                                <td className="px-5 py-3.5 text-gray-700">{r.studentName}</td>
                                <td className="px-5 py-3.5">
                                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase ${
                                    r.assignmentType === "direct" ? "bg-rose-100 text-rose-600" :
                                    r.assignmentType === "lead" ? "bg-blue-100 text-blue-600" :
                                    "bg-purple-100 text-purple-600"
                                  }`}>{r.assignmentType}</span>
                                </td>
                                <td className="px-5 py-3.5 text-xs text-gray-400">
                                  {r.markedAt ? new Date(r.markedAt).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "—"}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                        <div className="px-5 py-2.5 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
                          <span className="text-xs text-gray-400 font-medium">{sortedFiltered.length} record{sortedFiltered.length !== 1 ? "s" : ""} shown</span>
                          <span className="text-xs text-teal-600 font-bold">{attendanceRecords.length} total in database</span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* ─── DEMO REQUESTS TAB ─── */}
              {activeTab === "demos" && (
                <div>
                  {demoRequests.length === 0 ? (
                    <div className="p-12 text-center text-gray-500">No demo requests yet.</div>
                  ) : (
                    <div className="divide-y divide-gray-100">
                      {demoRequests.map((demo) => {
                        const statusInfo = DEMO_STATUSES[demo.status] || DEMO_STATUSES.pending;
                        return (
                          <div key={demo.id} className="p-6 hover:bg-gray-50/50 transition-colors">
                            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-3 mb-2 flex-wrap">
                                  <span className={`px-2.5 py-1 text-xs font-bold rounded-lg border ${statusInfo.color}`}>
                                    {statusInfo.label}
                                  </span>
                                  <span className="text-xs text-gray-400">{formatDate(demo.createdAt)}</span>
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-1 text-sm">
                                  <div><span className="text-gray-400">Student:</span> <span className="font-semibold text-gray-900">{demo.studentName}</span></div>
                                  <div><span className="text-gray-400">Email:</span> <span className="text-gray-700">{demo.studentEmail}</span></div>
                                  <div><span className="text-gray-400">Phone:</span> <span className="text-gray-700 font-mono">{demo.studentPhone || "N/A"}</span></div>
                                  <div><span className="text-gray-400">Tutor:</span> <span className="font-semibold text-primary-dark">{demo.tutorName}</span></div>
                                  <div><span className="text-gray-400">Subject:</span> <span className="text-gray-700">{demo.subject}</span></div>
                                  {demo.area && <div><span className="text-gray-400">Area:</span> <span className="text-gray-700">{demo.area}</span></div>}
                                </div>
                                {demo.message && (
                                  <div className="mt-2 p-3 bg-gray-50 rounded-xl text-sm text-gray-600 italic">
                                    &quot;{demo.message}&quot;
                                  </div>
                                )}
                              </div>
                              <div className="flex items-center gap-2 shrink-0 flex-wrap">
                                <div className="flex flex-col gap-2">
                                  <select
                                    value={demo.status}
                                    onChange={(e) => handleDemoStatusChange(demo.id, e.target.value)}
                                    className="px-3 py-2 text-xs font-bold border border-gray-200 rounded-lg bg-white focus:ring-2 focus:ring-primary"
                                  >
                                    {Object.entries(DEMO_STATUSES).map(([key, val]) => (
                                      <option key={key} value={key}>{val.label}</option>
                                    ))}
                                  </select>
                                  <div className="flex flex-col gap-1 mt-1">
                                      <input
                                        type="number"
                                        placeholder="Monthly Fee (₹)"
                                        value={manualFeeState[demo.id] || ""}
                                        onChange={(e) => setManualFeeState({ ...manualFeeState, [demo.id]: e.target.value })}
                                        className="px-3 py-1.5 text-xs font-semibold border border-gray-200 rounded-lg bg-gray-50 focus:ring-2 focus:ring-primary w-full text-center mb-1"
                                      />
                                      <button 
                                        onClick={() => handleAssignTutorToDemo(demo.id, demo.tutorUserId, manualFeeState[demo.id] ? parseInt(manualFeeState[demo.id], 10) : null)}
                                        className="px-3 py-1.5 bg-primary text-white text-xs font-bold rounded-lg hover:bg-primary-dark transition-colors text-center w-full"
                                      >
                                        Confirm Assignment
                                      </button>
                                    </div>
                                  <button onClick={() => handleDeleteDemo(demo.id)} className="text-xs font-bold text-red-600 hover:text-red-700 px-3 py-2 text-center">
                                    Delete
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* ─── LEADS TAB ─── */}
              {activeTab === "leads" && (
                <div>
                  {leads.length === 0 ? (
                    <div className="p-12 text-center text-gray-500">No leads found.</div>
                  ) : (
                    <div className="divide-y divide-gray-100">
                      {leads.map((lead) => (
                        <div key={lead.id} className="p-6 hover:bg-gray-50/50 transition-colors">
                          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-2 flex-wrap">
                                <span className={`px-2.5 py-1 text-xs font-bold rounded-lg border ${
                                  lead.status === "assigned" ? "bg-green-100 text-green-700 border-green-200" :
                                  lead.status === "closed" ? "bg-gray-100 text-gray-500 border-gray-200" :
                                  "bg-yellow-100 text-yellow-700 border-yellow-200"
                                }`}>
                                  {lead.status === "assigned" ? "Assigned" : lead.status === "closed" ? "Closed" : "Open"}
                                </span>
                                <span className="text-xs text-gray-400">{formatDate(lead.createdAt)}</span>
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-1 text-sm">
                                <div><span className="text-gray-400">Name:</span> <span className="font-semibold text-gray-900">{lead.name}</span></div>
                                <div><span className="text-gray-400">Phone:</span> <span className="font-mono text-gray-700">{lead.phone}</span></div>
                                <div><span className="text-gray-400">Subject:</span> <span className="font-semibold text-primary-dark">{lead.subject}</span></div>
                                <div><span className="text-gray-400">Area:</span> <span className="text-gray-700">{lead.area}</span></div>
                                <div><span className="text-gray-400">Class:</span> <span className="text-gray-700">{lead.class}</span></div>
                                {lead.budget && <div><span className="text-gray-400">Budget:</span> <span className="text-green-700">{lead.budget}</span></div>}
                              </div>

                              {/* Interested Tutors or Assigned Tutor */}
                              {lead.status === "assigned" && lead.assignedTutorId ? (
                                <div className="mt-3 p-3 bg-green-50 rounded-xl border border-green-100 flex items-center gap-3">
                                  <div className="w-8 h-8 bg-green-100 text-green-600 rounded-full flex items-center justify-center font-bold">
                                    ✓
                                  </div>
                                  <div>
                                    <div className="text-xs text-green-600 font-bold uppercase tracking-widest">Assigned Tutor</div>
                                    <div className="text-sm font-bold text-gray-900">
                                      {tutors.find(t => t.userId === lead.assignedTutorId)?.name || "Unknown Tutor"}
                                    </div>
                                  </div>
                                </div>
                              ) : lead.interestedTutors?.length > 0 ? (
                                <div className="mt-3">
                                  <button
                                    onClick={() => loadInterestedTutors(lead.id, lead.interestedTutors)}
                                    className="text-xs font-bold text-primary hover:text-primary-dark flex items-center gap-1"
                                  >
                                    <span>🙋 {lead.interestedTutors.length} Interested Tutor{lead.interestedTutors.length !== 1 ? "s" : ""}</span>
                                    <svg className={`w-3 h-3 transition-transform ${expandedLead === lead.id ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                    </svg>
                                  </button>
                                  {expandedLead === lead.id && interestedDetails[lead.id] && (
                                    <div className="mt-2 space-y-2">
                                      {interestedDetails[lead.id].map(t => (
                                        <div key={t.userId} className="flex items-center justify-between gap-3 p-3 bg-indigo-50 rounded-xl">
                                          <div>
                                            <span className="text-sm font-bold text-gray-900">{t.name}</span>
                                            <span className="text-xs text-gray-500 ml-2">{t.area}</span>
                                            <div className="text-xs text-gray-400 mt-0.5">{t.subjects?.join(", ")}</div>
                                          </div>
                                          {lead.status !== "assigned" && (
                                            <div className="flex flex-col gap-1 items-end shrink-0">
                                              <input
                                                type="number"
                                                placeholder="Fee (₹)"
                                                value={manualFeeState[`${lead.id}_${t.userId}`] || ""}
                                                onChange={(e) => setManualFeeState({ ...manualFeeState, [`${lead.id}_${t.userId}`]: e.target.value })}
                                                className="px-2 py-1 text-xs border border-gray-200 rounded max-w-[80px]"
                                              />
                                              <button
                                                onClick={() => handleAssignTutorToLead(lead.id, t.userId, manualFeeState[`${lead.id}_${t.userId}`] ? parseInt(manualFeeState[`${lead.id}_${t.userId}`], 10) : null)}
                                                className="px-3 py-1.5 bg-primary text-white text-xs font-bold rounded-lg hover:bg-primary-dark transition-colors"
                                              >
                                                Assign
                                              </button>
                                            </div>
                                          )}
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              ) : null}

                              {/* Manual Assignment */}
                              {lead.status !== "assigned" && (
                                <div className="mt-3 flex items-center gap-2 border-t border-gray-100 pt-3">
                                  <select
                                    value={manualAssignState[lead.id] || ""}
                                    onChange={(e) => setManualAssignState({ ...manualAssignState, [lead.id]: e.target.value })}
                                    className="px-3 py-1.5 text-xs font-semibold border border-gray-200 rounded-lg bg-gray-50 focus:ring-2 focus:ring-primary max-w-[200px] truncate"
                                  >
                                    <option value="">-- Assign Any Tutor --</option>
                                    {tutors.filter(t => t.isVerified).map(t => (
                                      <option key={t.userId} value={t.userId}>{t.name} ({t.area})</option>
                                    ))}
                                  </select>
                                  {manualAssignState[lead.id] && (
                                    <div className="flex items-center gap-2">
                                      <input
                                        type="number"
                                        placeholder="Fee (₹)"
                                        value={manualFeeState[`manual_${lead.id}`] || ""}
                                        onChange={(e) => setManualFeeState({ ...manualFeeState, [`manual_${lead.id}`]: e.target.value })}
                                        className="px-3 py-1.5 text-xs font-semibold border border-gray-200 rounded-lg bg-gray-50 focus:ring-2 focus:ring-primary w-24"
                                      />
                                      <button
                                        onClick={() => handleAssignTutorToLead(lead.id, manualAssignState[lead.id], manualFeeState[`manual_${lead.id}`] ? parseInt(manualFeeState[`manual_${lead.id}`], 10) : null)}
                                        className="px-3 py-1.5 bg-primary text-white text-xs font-bold rounded-lg hover:bg-primary-dark transition-colors shrink-0"
                                      >
                                        Assign
                                      </button>
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <button onClick={() => handleDeleteLead(lead.id)} className="text-xs font-bold text-red-600 hover:text-red-700 px-3 py-2">
                                Delete
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* ─── TUTORS TAB ─── */}
              {activeTab === "tutors" && (
                <div className="divide-y divide-gray-100">
                  <div className="px-6 py-3 bg-gray-50 flex items-center gap-3">
                    <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">{tutors.length} Tutors</span>
                    <span className="text-xs text-gray-400">• Click any row to expand full profile</span>
                  </div>
                  {tutors.map((tutor) => (
                    <div key={tutor.id} className="hover:bg-gray-50/50 transition-colors">
                      {/* Collapsed Row */}
                      <div
                        className="px-6 py-4 flex items-center justify-between gap-4 cursor-pointer"
                        onClick={() => setExpandedTutorId(expandedTutorId === tutor.id ? null : tutor.id)}
                      >
                        <div className="flex items-center gap-4 flex-1 min-w-0">
                          <div className="w-10 h-10 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center font-black text-lg shrink-0">
                            {tutor.name?.[0]?.toUpperCase() || "T"}
                          </div>
                          <div className="min-w-0">
                            <div className="font-bold text-gray-900 flex items-center gap-2">
                              {tutor.name}
                              {tutor.isVerified && <span className="text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-black">✓ Verified</span>}
                              {!tutor.isVerified && <span className="text-[10px] bg-gray-100 text-gray-400 px-2 py-0.5 rounded-full font-black">Unverified</span>}
                            </div>
                            <div className="text-xs text-gray-500 mt-0.5 truncate">{tutor.phone} {tutor.area ? `• ${tutor.area}` : ""}</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          {tutor.rating && (
                            <span className="flex items-center gap-1 text-xs font-bold text-amber-600 bg-amber-50 px-2 py-1 rounded-lg">
                              ⭐ {tutor.rating} ({tutor.ratingCount || 0})
                            </span>
                          )}
                          <span className="text-xs text-gray-400">{tutor.subjects?.slice(0, 2).join(", ")}{tutor.subjects?.length > 2 ? " ..." : ""}</span>
                          <svg className={`w-4 h-4 text-gray-400 transition-transform ${expandedTutorId === tutor.id ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                          </svg>
                        </div>
                      </div>

                      {/* Expanded Detail Card */}
                      {expandedTutorId === tutor.id && (
                        <div className="mx-4 mb-4 p-5 bg-orange-50/50 border border-orange-100 rounded-2xl">
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
                            <div className="bg-white rounded-xl p-3 border border-orange-100">
                              <div className="text-[10px] font-black text-orange-500 uppercase tracking-widest mb-1">📞 Phone</div>
                              <div className="text-sm font-semibold text-gray-900 font-mono">{tutor.phone || "—"}</div>
                            </div>
                            <div className="bg-white rounded-xl p-3 border border-orange-100">
                              <div className="text-[10px] font-black text-orange-500 uppercase tracking-widest mb-1">📍 Area / Address</div>
                              <div className="text-sm font-semibold text-gray-900">{tutor.area || "—"}</div>
                              {tutor.address && <div className="text-xs text-gray-400 mt-0.5">{tutor.address}</div>}
                            </div>
                            <div className="bg-white rounded-xl p-3 border border-orange-100">
                              <div className="text-[10px] font-black text-orange-500 uppercase tracking-widest mb-1">🎓 Teaching Mode</div>
                              <div className="text-sm font-semibold text-gray-900">{tutor.mode || "—"}</div>
                            </div>
                            <div className="bg-white rounded-xl p-3 border border-orange-100">
                              <div className="text-[10px] font-black text-orange-500 uppercase tracking-widest mb-1">📚 Subjects</div>
                              <div className="text-sm font-semibold text-gray-900">{tutor.subjects?.join(", ") || "—"}</div>
                            </div>
                            <div className="bg-white rounded-xl p-3 border border-orange-100">
                              <div className="text-[10px] font-black text-orange-500 uppercase tracking-widest mb-1">🏫 Classes</div>
                              <div className="text-sm font-semibold text-gray-900">{tutor.classes?.join(", ") || "—"}</div>
                            </div>
                            <div className="bg-white rounded-xl p-3 border border-orange-100">
                              <div className="text-[10px] font-black text-orange-500 uppercase tracking-widest mb-1">🏆 Experience</div>
                              <div className="text-sm font-semibold text-gray-900">{tutor.experience ? `${tutor.experience} years` : "—"}</div>
                            </div>
                            {tutor.gender && (
                              <div className="bg-white rounded-xl p-3 border border-orange-100">
                                <div className="text-[10px] font-black text-orange-500 uppercase tracking-widest mb-1">👤 Gender</div>
                                <div className="text-sm font-semibold text-gray-900 capitalize">{tutor.gender}</div>
                              </div>
                            )}
                            {tutor.qualification && (
                              <div className="bg-white rounded-xl p-3 border border-orange-100">
                                <div className="text-[10px] font-black text-orange-500 uppercase tracking-widest mb-1">🎖️ Qualification</div>
                                <div className="text-sm font-semibold text-gray-900">{tutor.qualification}</div>
                              </div>
                            )}
                            {tutor.email && (
                              <div className="bg-white rounded-xl p-3 border border-orange-100">
                                <div className="text-[10px] font-black text-orange-500 uppercase tracking-widest mb-1">📧 Email</div>
                                <div className="text-sm font-semibold text-gray-900 truncate">{tutor.email}</div>
                              </div>
                            )}
                            <div className="bg-white rounded-xl p-3 border border-orange-100">
                              <div className="text-[10px] font-black text-orange-500 uppercase tracking-widest mb-1">⭐ Rating</div>
                              <div className="text-sm font-semibold text-gray-900">
                                {tutor.rating ? `${tutor.rating}/5 (${tutor.ratingCount || 0} reviews)` : "No ratings yet"}
                              </div>
                            </div>
                          </div>
                          {tutor.bio && (
                            <div className="bg-white rounded-xl p-3 border border-orange-100 mb-4">
                              <div className="text-[10px] font-black text-orange-500 uppercase tracking-widest mb-1">📝 Bio</div>
                              <div className="text-sm text-gray-700">{tutor.bio}</div>
                            </div>
                          )}
                          <div className="flex items-center gap-3 flex-wrap">
                            <button
                              onClick={() => { setDirectTutor(tutor.id); setActiveTab("direct-assign"); }}
                              className="px-4 py-2 bg-rose-500 text-white text-xs font-bold rounded-lg hover:bg-rose-600 transition-colors"
                            >
                              🔗 Assign to Student
                            </button>
                            <button onClick={() => handleVerify(tutor.id, tutor.isVerified)}
                              className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors ${
                                tutor.isVerified
                                  ? "bg-orange-100 text-orange-700 hover:bg-orange-200"
                                  : "bg-green-100 text-green-700 hover:bg-green-200"
                              }`}>
                              {tutor.isVerified ? "Unverify" : "✓ Verify"}
                            </button>
                            <a href={`tel:${tutor.phone}`} className="px-4 py-2 bg-gray-100 text-gray-700 text-xs font-bold rounded-lg hover:bg-gray-200 transition-colors">
                              📞 Call
                            </a>
                            {tutor.phone && (
                              <a href={`https://wa.me/${tutor.phone?.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="px-4 py-2 bg-green-50 text-green-700 text-xs font-bold rounded-lg hover:bg-green-100 transition-colors">
                                💬 WhatsApp
                              </a>
                            )}
                            <button onClick={() => handleDeleteTutor(tutor.id)} className="px-4 py-2 bg-red-50 text-red-600 text-xs font-bold rounded-lg hover:bg-red-100 transition-colors">
                              🗑️ Delete
                            </button>
                            <button
                              onClick={() => handleBlockUser(tutor.userId, tutor.blocked)}
                              className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors ${
                                tutor.blocked
                                  ? "bg-green-50 text-green-700 hover:bg-green-100"
                                  : "bg-red-50 text-red-700 hover:bg-red-100"
                              }`}
                            >
                              {tutor.blocked ? "✅ Unblock" : "🚫 Block"}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                  {tutors.length === 0 && (
                    <div className="px-6 py-8 text-center text-gray-500">No tutors found.</div>
                  )}
                </div>
              )}

              {/* ─── ASSIGNMENTS MAP TAB ─── */}
              {activeTab === "assignments" && (
                <div className="p-6">
                  <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center text-green-600 text-xl">
                        🗺️
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-gray-900">Student-Tutor Mappings</h3>
                        <p className="text-sm text-gray-500">All successful connections between students and tutors.</p>
                      </div>
                    </div>
                    <div className="w-full sm:w-72">
                      <input 
                        type="text" 
                        value={mapSearch} 
                        onChange={(e) => setMapSearch(e.target.value)} 
                        placeholder="Search student or tutor..." 
                        className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    {/* Map assigned leads */}
                    {leads.filter(l => l.status === "assigned" && l.assignedTutorId).filter(l => {
                      if (!mapSearch) return true;
                      const searchStr = mapSearch.toLowerCase();
                      const tutor = tutors.find(t => t.userId === l.assignedTutorId);
                      return l.name?.toLowerCase().includes(searchStr) || 
                             tutor?.name?.toLowerCase().includes(searchStr);
                    }).map(lead => {
                      const tutor = tutors.find(t => t.userId === lead.assignedTutorId);
                      return (
                        <div key={`lead-${lead.id}`} className="flex flex-col sm:flex-row sm:items-center gap-4 p-5 bg-gray-50 border border-gray-100 rounded-2xl">
                          <div className="flex-1 bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                            <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Student</div>
                            <div className="font-bold text-gray-900">{lead.name}</div>
                            <div className="text-xs text-gray-500">{lead.phone} • {lead.area}</div>
                          </div>
                          
                          <div className="flex flex-col items-center shrink-0">
                            <span className="text-xs font-bold text-primary-dark bg-indigo-50 px-3 py-1 rounded-full mb-1">{lead.subject}</span>
                            <svg className="w-6 h-6 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                            </svg>
                          </div>

                          <div className="flex-1 bg-green-50 p-4 rounded-xl border border-green-100 shadow-sm">
                            <div className="text-[10px] font-black text-green-600 uppercase tracking-widest mb-1">Assigned Tutor</div>
                            <div className="font-bold text-gray-900">{tutor?.name || "Unknown"}</div>
                            <div className="text-xs text-gray-500">{tutor?.phone || "No phone"} • {tutor?.area || ""}</div>
                            <div className="text-[10px] font-bold text-green-500 mt-1.5 flex items-center gap-1">
                              📅 Assigned on: {lead.updatedAt ? formatDate(lead.updatedAt) : lead.createdAt ? formatDate(lead.createdAt) : "N/A"}
                            </div>
                          </div>
                        </div>
                      );
                    })}

                    {/* Map assigned demo requests */}
                    {demoRequests.filter(d => d.status === "assigned" && d.assignedTutorId).filter(d => {
                      if (!mapSearch) return true;
                      const searchStr = mapSearch.toLowerCase();
                      const tutor = tutors.find(t => t.userId === d.assignedTutorId);
                      return d.studentName?.toLowerCase().includes(searchStr) || 
                             (tutor?.name || d.tutorName)?.toLowerCase().includes(searchStr);
                    }).map(demo => {
                      const tutor = tutors.find(t => t.userId === demo.assignedTutorId);
                      return (
                        <div key={`demo-${demo.id}`} className="flex flex-col sm:flex-row sm:items-center gap-4 p-5 bg-gray-50 border border-gray-100 rounded-2xl">
                          <div className="flex-1 bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                            <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Student (Demo)</div>
                            <div className="font-bold text-gray-900">{demo.studentName}</div>
                            <div className="text-xs text-gray-500">{demo.studentEmail} {demo.area ? `• ${demo.area}` : ""}</div>
                          </div>
                          
                          <div className="flex flex-col items-center shrink-0">
                            <span className="text-xs font-bold text-purple-700 bg-purple-100 px-3 py-1 rounded-full mb-1">{demo.subject}</span>
                            <svg className="w-6 h-6 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                            </svg>
                          </div>

                          <div className="flex-1 bg-green-50 p-4 rounded-xl border border-green-100 shadow-sm">
                            <div className="text-[10px] font-black text-green-600 uppercase tracking-widest mb-1">Assigned Tutor</div>
                            <div className="font-bold text-gray-900">{tutor?.name || demo.tutorName}</div>
                            <div className="text-xs text-gray-500">{tutor?.phone || "No phone"} • {tutor?.area || ""}</div>
                            <div className="text-[10px] font-bold text-green-500 mt-1.5 flex items-center gap-1">
                              📅 Assigned on: {demo.updatedAt ? formatDate(demo.updatedAt) : demo.createdAt ? formatDate(demo.createdAt) : "N/A"}
                            </div>
                          </div>
                        </div>
                      );
                    })}

                    {leads.filter(l => l.status === "assigned").length === 0 && 
                     demoRequests.filter(d => d.status === "assigned").length === 0 &&
                     adminAssignments.length === 0 && (
                      <div className="text-center py-12 text-gray-500">
                        No tutors have been assigned to students yet.
                      </div>
                    )}

                    {/* Direct admin assignments */}
                    {adminAssignments.filter(a => {
                      if (!mapSearch) return true;
                      const s = mapSearch.toLowerCase();
                      return a.studentName?.toLowerCase().includes(s) || a.tutorName?.toLowerCase().includes(s);
                    }).map(a => (
                      <div key={`direct-${a.id}`} className="flex flex-col sm:flex-row sm:items-center gap-4 p-5 bg-rose-50/60 border border-rose-100 rounded-2xl">
                        <div className="shrink-0">
                          <span className="text-[10px] font-black bg-rose-100 text-rose-600 px-2 py-1 rounded-full uppercase tracking-widest">🔗 Direct</span>
                        </div>
                        <div className="flex-1 bg-white p-4 rounded-xl border border-rose-100 shadow-sm">
                          <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Student</div>
                          <div className="font-bold text-gray-900">{a.studentName}</div>
                          <div className="text-xs text-gray-500">{a.studentEmail} {a.studentPhone ? `• ${a.studentPhone}` : ""}</div>
                        </div>
                        <div className="flex flex-col items-center shrink-0">
                          <span className="text-xs font-bold text-rose-700 bg-rose-100 px-3 py-1 rounded-full mb-1">{a.subject}</span>
                          {a.monthlyFee && <span className="text-[10px] font-bold text-green-700 bg-green-50 px-2 py-0.5 rounded-full">₹{a.monthlyFee}/mo</span>}
                          <svg className="w-5 h-5 text-rose-400 mt-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                          </svg>
                        </div>
                        <div className="flex-1 bg-rose-50 p-4 rounded-xl border border-rose-100 shadow-sm">
                          <div className="text-[10px] font-black text-rose-600 uppercase tracking-widest mb-1">Assigned Tutor</div>
                          <div className="font-bold text-gray-900">{a.tutorName}</div>
                          <div className="text-xs text-gray-500">{a.tutorPhone || "No phone"}</div>
                          {a.notes && <div className="text-xs text-gray-400 mt-1 italic">&quot;{a.notes}&quot;</div>}
                          <div className="text-[10px] font-bold text-rose-500 mt-1.5 flex items-center gap-1">
                            📅 Assigned on: {a.createdAt ? formatDate(a.createdAt) : "N/A"}
                          </div>
                        </div>
                        <button
                          onClick={() => handleDeleteDirectAssignment(a.id)}
                          className="px-3 py-1.5 text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors shrink-0"
                        >
                          Delete
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ─── ALERTS TAB ─── */}
              {activeTab === "alerts" && (
                <div className="p-6">
                  <div className="mb-6 flex items-center gap-3">
                    <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center text-red-600 text-xl">
                      🔔
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">Admin Alerts</h3>
                      <p className="text-sm text-gray-500">In-app notifications for new demo requests and tutor interests.</p>
                    </div>
                  </div>

                  {adminAlerts.length === 0 ? (
                    <div className="text-center py-12 text-gray-500">
                      No alerts yet.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {adminAlerts.map(alert => (
                        <div key={alert.id} className={`flex items-start justify-between gap-4 p-4 rounded-2xl border transition-colors ${
                          alert.isRead ? "bg-white border-gray-100 opacity-60" : "bg-indigo-50 border-indigo-100 shadow-sm"
                        }`}>
                          <div className="flex items-start gap-3 flex-1">
                            <div className={`mt-1 w-2 h-2 rounded-full shrink-0 ${alert.isRead ? "bg-transparent" : "bg-primary"}`} />
                            <div>
                              <p className={`text-sm ${alert.isRead ? "text-gray-600 font-medium" : "text-gray-900 font-bold"}`}>
                                {alert.message}
                              </p>
                              <div className="flex items-center gap-2 mt-1.5">
                                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                                  {alert.type === "demo_request" ? "Demo Request" : "Tutor Interest"}
                                </span>
                                <span className="text-xs text-gray-400">• {formatDate(alert.createdAt)}</span>
                              </div>
                            </div>
                          </div>
                          {!alert.isRead && (
                            <button
                              onClick={() => handleMarkAlertRead(alert.id)}
                              className="px-3 py-1.5 text-xs font-bold text-primary bg-primary/10 rounded-lg hover:bg-primary/20 transition-colors shrink-0"
                            >
                              Mark Read
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* ─── ANNOUNCEMENTS TAB ─── */}
              {activeTab === "announcements" && (
                <div className="p-6">
                  <div className="mb-6 flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600 text-xl">
                      📢
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">Broadcast Announcements</h3>
                      <p className="text-sm text-gray-500">Send pop-up notifications to all registered tutors.</p>
                    </div>
                  </div>

                  <form onSubmit={handleCreateAnnouncement} className="bg-blue-50 border border-blue-100 p-6 rounded-2xl mb-8">
                    <h4 className="font-bold text-gray-900 mb-4">Create New Announcement</h4>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1">Title</label>
                        <input 
                          type="text" 
                          value={newAnnouncement.title}
                          onChange={(e) => setNewAnnouncement({...newAnnouncement, title: e.target.value})}
                          placeholder="e.g., Important Platform Update"
                          className="w-full px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1">Message</label>
                        <textarea 
                          value={newAnnouncement.message}
                          onChange={(e) => setNewAnnouncement({...newAnnouncement, message: e.target.value})}
                          placeholder="Write your announcement details here..."
                          rows={3}
                          className="w-full px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary focus:border-primary outline-none resize-none"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1">Target Audience</label>
                        <select
                          value={newAnnouncement.target}
                          onChange={(e) => setNewAnnouncement({...newAnnouncement, target: e.target.value})}
                          className="w-full px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                        >
                          <option value="tutors">Only Tutors</option>
                          <option value="students">Only Students</option>
                          <option value="all">Everyone</option>
                        </select>
                      </div>
                      <button 
                        type="submit" 
                        disabled={isCreatingAnnouncement}
                        className="px-6 py-2.5 bg-primary text-white font-bold rounded-xl hover:bg-primary-dark transition-all disabled:opacity-50"
                      >
                        {isCreatingAnnouncement ? "Sending..." : "Send Announcement"}
                      </button>
                    </div>
                  </form>

                  <h4 className="font-bold text-gray-900 mb-4">Past Announcements</h4>
                  {announcements.length === 0 ? (
                    <div className="text-center py-12 text-gray-500">
                      No announcements sent yet.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {announcements.map(announcement => (
                        <div key={announcement.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 bg-white border border-gray-100 shadow-sm rounded-2xl">
                          <div>
                            <h5 className="font-bold text-gray-900">{announcement.title}</h5>
                            <p className="text-sm text-gray-600 mt-1">{announcement.message}</p>
                            <div className="flex items-center gap-2 mt-2">
                              <span className={`px-2 py-0.5 text-[10px] font-black uppercase tracking-widest rounded-md ${
                                announcement.target === "students" ? "bg-purple-100 text-purple-700" :
                                announcement.target === "all" ? "bg-orange-100 text-orange-700" :
                                "bg-blue-100 text-blue-700"
                              }`}>
                                {announcement.target || "tutors"}
                              </span>
                              <div className="text-xs text-gray-400 font-medium">
                                Sent on: {new Date(announcement.createdAt).toLocaleString()}
                              </div>
                            </div>
                          </div>
                          <button
                            onClick={() => handleDeleteAnnouncement(announcement.id)}
                            className="px-4 py-2 text-sm font-bold text-red-600 bg-red-50 hover:bg-red-100 rounded-xl transition-colors shrink-0"
                          >
                            Delete
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* ─── ROLE REQUESTS TAB ─── */}
              {activeTab === "role-requests" && (
                <div className="p-6">
                  <div className="mb-6 flex items-center gap-3">
                    <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center text-orange-600 text-xl">
                      👤
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">Role Change Requests</h3>
                      <p className="text-sm text-gray-500">Manage user requests to change their account type.</p>
                    </div>
                  </div>

                  {roleRequests.length === 0 ? (
                    <div className="text-center py-12 text-gray-500">
                      No role change requests found.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm text-gray-600">
                        <thead className="bg-gray-50 text-gray-900 font-semibold border-b border-gray-100">
                          <tr>
                            <th className="px-6 py-4">User Name</th>
                            <th className="px-6 py-4">From</th>
                            <th className="px-6 py-4">To</th>
                            <th className="px-6 py-4">Status</th>
                            <th className="px-6 py-4">Date</th>
                            <th className="px-6 py-4 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {roleRequests.map((req) => (
                            <tr key={req.id} className="hover:bg-gray-50/50">
                              <td className="px-6 py-4 font-medium text-gray-900">{req.name}</td>
                              <td className="px-6 py-4 capitalize">{req.currentRole}</td>
                              <td className="px-6 py-4 font-bold text-primary capitalize">{req.requestedRole}</td>
                              <td className="px-6 py-4">
                                <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                                  req.status === "approved" ? "bg-green-100 text-green-700" :
                                  req.status === "rejected" ? "bg-red-100 text-red-700" :
                                  "bg-yellow-100 text-yellow-700"
                                }`}>
                                  {req.status}
                                </span>
                              </td>
                              <td className="px-6 py-4 text-gray-400 text-xs">{formatDate(req.createdAt)}</td>
                              <td className="px-6 py-4 text-right space-x-2">
                                {req.status === "pending" && (
                                  <>
                                    <button
                                      onClick={() => handleApproveRole(req.id)}
                                      className="px-3 py-1.5 bg-green-500 text-white text-xs font-bold rounded-lg hover:bg-green-600 transition-colors"
                                    >
                                      Approve
                                    </button>
                                    <button
                                      onClick={() => handleRejectRole(req.id)}
                                      className="px-3 py-1.5 bg-red-100 text-red-600 text-xs font-bold rounded-lg hover:bg-red-200 transition-colors"
                                    >
                                      Reject
                                    </button>
                                  </>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* ─── ALL USERS TAB ─── */}
              {activeTab === "users" && (
                <div className="p-6">
                  <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center text-indigo-600 text-xl">
                        👥
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-gray-900">Registered Users</h3>
                        <p className="text-sm text-gray-500">Every student and tutor who has signed up.</p>
                      </div>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <select 
                        value={roleFilter}
                        onChange={(e) => setRoleFilter(e.target.value)}
                        className="px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary outline-none"
                      >
                        <option value="all">All Roles</option>
                        <option value="student">Students</option>
                        <option value="tutor">Tutors</option>
                      </select>
                      <input 
                        type="text" 
                        value={userSearch} 
                        onChange={(e) => setUserSearch(e.target.value)} 
                        placeholder="Search by name or email..." 
                        className="w-full sm:w-64 px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary outline-none"
                      />
                      <button 
                        onClick={() => setCreateUserOpen(true)}
                        className="px-4 py-2 bg-indigo-600 text-white font-bold rounded-xl text-sm hover:bg-indigo-700 transition-colors shadow-sm"
                      >
                        + Create User
                      </button>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-gray-600">
                      <thead className="bg-gray-50 text-gray-900 font-semibold border-b border-gray-100">
                        <tr>
                          <th className="px-6 py-4">Name</th>
                          <th className="px-6 py-4">Contact Info</th>
                          <th className="px-6 py-4">Role</th>
                          <th className="px-6 py-4">Joined On</th>
                          <th className="px-6 py-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {users
                          .filter(u => {
                            const matchesRole = roleFilter === "all" || u.role === roleFilter;
                            const matchesSearch = !userSearch || 
                              u.name?.toLowerCase().includes(userSearch.toLowerCase()) ||
                              u.email?.toLowerCase().includes(userSearch.toLowerCase()) ||
                              u.phone?.includes(userSearch);
                            return matchesRole && matchesSearch;
                          })
                          .map((u) => (
                            <tr key={u.id} className="hover:bg-gray-50/50">
                              <td className="px-6 py-4">
                                <div className="font-bold text-gray-900">{u.name || "N/A"}</div>
                              </td>
                              <td className="px-6 py-4 space-y-1">
                                {u.email && (
                                  <div className="flex items-center gap-2 text-xs font-mono text-gray-600">
                                    <span className="text-gray-400">📧</span> {u.email}
                                  </div>
                                )}
                                {u.phone && (
                                  <div className="flex items-center gap-2 text-xs font-mono text-gray-600">
                                    <span className="text-gray-400">📞</span> {u.phone}
                                  </div>
                                )}
                                {(u.area || u.grade || u.subjectsOfInterest || u.gender) && (
                                  <div className="text-[10px] text-gray-500 mt-1 pl-6 border-l-2 border-gray-100">
                                    {u.gender && <div><span className="font-semibold">Gender:</span> <span className="capitalize">{u.gender}</span></div>}
                                    {u.area && <div><span className="font-semibold">Area:</span> {u.area}</div>}
                                    {u.grade && <div><span className="font-semibold">Grade:</span> {u.grade}</div>}
                                    {u.subjectsOfInterest && <div className="truncate max-w-[200px]" title={u.subjectsOfInterest}><span className="font-semibold">Subjects:</span> {u.subjectsOfInterest}</div>}
                                  </div>
                                )}
                              </td>
                               <td className="px-6 py-4">
                                <div className="flex items-center gap-2">
                                  <span className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-widest ${
                                    u.role === "tutor" ? "bg-orange-100 text-orange-700" : "bg-purple-100 text-purple-700"
                                  }`}>
                                    {u.role || "student"}
                                  </span>
                                  {u.role === "tutor" && !u.hasTutorProfile && (
                                    <span className="text-amber-500 cursor-help" title="No tutor profile found! User might have abandoned signup. Click 'Move to Students' to fix.">
                                      ⚠️
                                    </span>
                                  )}
                                </div>
                              </td>
                              <td className="px-6 py-4 text-gray-400 text-xs">
                                {u.createdAt ? formatDate(u.createdAt) : "Legacy"}
                              </td>
                              <td className="px-6 py-4 text-right">
                                <div className="flex justify-end gap-2">
                                  {u.email && (
                                    <a href={`mailto:${u.email}`} className="p-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors title='Email'">
                                      📧
                                    </a>
                                  )}
                                  {u.phone && (
                                    <a href={`tel:${u.phone}`} className="p-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors title='Call'">
                                      📞
                                    </a>
                                  )}
                                  {u.phone && (
                                    <a href={`https://wa.me/${u.phone.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="p-2 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors title='WhatsApp'">
                                      💬
                                    </a>
                                  )}
                                  {u.role === "tutor" && !u.hasTutorProfile && (
                                    <button 
                                      onClick={() => handleUpdateUserRole(u.id, u.role)} 
                                      className="px-3 py-1 bg-amber-50 text-amber-700 text-[10px] font-bold rounded-lg hover:bg-amber-100 transition-colors"
                                      title="Convert back to student"
                                    >
                                      Move to Students
                                    </button>
                                  )}
                                  <button onClick={() => setResetPwdUser(u.id)} className="p-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors" title="Reset Password">
                                      🔑
                                  </button>
                                  {(!u.role || u.role === "student") && (
                                    <button onClick={() => handleDeleteStudent(u.id)} className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors" title="Delete Student">
                                      🗑️
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          ))}
                        {users.length === 0 && (
                          <tr>
                            <td colSpan="5" className="px-6 py-12 text-center text-gray-500">
                              No users found matching your filters.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Students Tab */}
              {activeTab === "students" && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
              <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-gray-100 flex flex-col sm:flex-row justify-between items-center gap-4 bg-gray-50/50">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">🎓 Student Directory</h3>
                    <p className="text-sm text-gray-500 mt-1">Manage and view all registered students</p>
                  </div>
                  <input 
                    type="text" placeholder="Search name, email, phone..." 
                    value={userSearch} onChange={(e) => setUserSearch(e.target.value)}
                    className="px-4 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary focus:outline-none min-w-[250px]"
                  />
                </div>
                <div className="divide-y divide-gray-100">
                  <div className="px-6 py-2 bg-gray-50">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Click any row to expand full profile</span>
                  </div>
                  {users
                    .filter(u => u.role === "student")
                    .filter(u => { const s = userSearch.toLowerCase(); return !userSearch || u.name?.toLowerCase().includes(s) || u.email?.toLowerCase().includes(s) || u.phone?.includes(userSearch); })
                    .map((u) => (
                      <div key={u.id} className="hover:bg-gray-50/50 transition-colors">
                        <div className="px-6 py-4 flex items-center justify-between gap-4 cursor-pointer" onClick={() => setExpandedStudentId(expandedStudentId === u.id ? null : u.id)}>
                          <div className="flex items-center gap-4 flex-1 min-w-0">
                            <div className="w-10 h-10 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center font-black text-lg shrink-0">{u.name?.[0]?.toUpperCase() || "S"}</div>
                            <div className="min-w-0">
                              <div className="font-bold text-gray-900">{u.name || "N/A"}</div>
                              <div className="text-xs text-gray-500 truncate">{u.email} {u.phone ? `• ${u.phone}` : ""}</div>
                            </div>
                          </div>
                          <div className="flex items-center gap-3 shrink-0">
                            {u.grade && <span className="text-xs bg-purple-50 text-purple-700 font-bold px-2 py-1 rounded-lg">{u.grade}</span>}
                            {u.area && <span className="text-xs text-gray-400">{u.area}</span>}
                            <button
                              onClick={(e) => { e.stopPropagation(); handleDeleteStudent(u.id); }}
                              className="p-1.5 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
                              title="Delete Student"
                            >
                              🗑️
                            </button>
                            <svg className={`w-4 h-4 text-gray-400 transition-transform ${expandedStudentId === u.id ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                          </div>
                        </div>
                        {expandedStudentId === u.id && (
                          <div className="mx-4 mb-4 p-5 bg-purple-50/50 border border-purple-100 rounded-2xl">
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
                              <div className="bg-white rounded-xl p-3 border border-purple-100"><div className="text-[10px] font-black text-purple-500 uppercase tracking-widest mb-1">📧 Email</div><div className="text-sm font-semibold text-gray-900 truncate">{u.email || "—"}</div></div>
                              <div className="bg-white rounded-xl p-3 border border-purple-100"><div className="text-[10px] font-black text-purple-500 uppercase tracking-widest mb-1">📞 Phone</div><div className="text-sm font-semibold text-gray-900 font-mono">{u.phone || "—"}</div></div>
                              <div className="bg-white rounded-xl p-3 border border-purple-100"><div className="text-[10px] font-black text-purple-500 uppercase tracking-widest mb-1">💬 WhatsApp</div><div className="text-sm font-semibold text-gray-900 font-mono">{u.whatsapp || u.phone || "—"}</div></div>
                              <div className="bg-white rounded-xl p-3 border border-purple-100"><div className="text-[10px] font-black text-purple-500 uppercase tracking-widest mb-1">👤 Gender</div><div className="text-sm font-semibold text-gray-900 capitalize">{u.gender || "—"}</div></div>
                              <div className="bg-white rounded-xl p-3 border border-purple-100"><div className="text-[10px] font-black text-purple-500 uppercase tracking-widest mb-1">📍 Area / Address</div><div className="text-sm font-semibold text-gray-900">{u.area || "—"}</div></div>
                              <div className="bg-white rounded-xl p-3 border border-purple-100"><div className="text-[10px] font-black text-purple-500 uppercase tracking-widest mb-1">🏫 Grade / Class</div><div className="text-sm font-semibold text-gray-900">{u.grade || "—"}</div></div>
                              <div className="bg-white rounded-xl p-3 border border-purple-100"><div className="text-[10px] font-black text-purple-500 uppercase tracking-widest mb-1">📚 Subjects</div><div className="text-sm font-semibold text-gray-900">{u.subjectsOfInterest || "—"}</div></div>
                              <div className="bg-white rounded-xl p-3 border border-purple-100"><div className="text-[10px] font-black text-purple-500 uppercase tracking-widest mb-1">📅 Joined</div><div className="text-sm font-semibold text-gray-900">{u.createdAt ? formatDate(u.createdAt) : "Legacy"}</div></div>
                            </div>
                            <div className="flex items-center gap-3 flex-wrap">
                              <button onClick={() => { setDirectStudent(u.id); setActiveTab("direct-assign"); }} className="px-4 py-2 bg-rose-500 text-white text-xs font-bold rounded-lg hover:bg-rose-600 transition-colors">🔗 Assign a Tutor</button>
                              {u.email && <a href={`mailto:${u.email}`} className="px-4 py-2 bg-gray-100 text-gray-700 text-xs font-bold rounded-lg hover:bg-gray-200 transition-colors">📧 Email</a>}
                              {u.phone && <a href={`tel:${u.phone}`} className="px-4 py-2 bg-gray-100 text-gray-700 text-xs font-bold rounded-lg hover:bg-gray-200 transition-colors">📞 Call</a>}
                              {u.phone && <a href={`https://wa.me/${u.phone.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="px-4 py-2 bg-green-50 text-green-700 text-xs font-bold rounded-lg hover:bg-green-100 transition-colors">💬 WhatsApp</a>}
                              <button
                                onClick={() => handleBlockUser(u.userId || u.id, u.blocked)}
                                className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors ${
                                  u.blocked
                                    ? "bg-green-50 text-green-700 hover:bg-green-100"
                                    : "bg-red-50 text-red-700 hover:bg-red-100"
                                }`}
                              >
                                {u.blocked ? "✅ Unblock" : "🚫 Block"}
                              </button>
                              <button onClick={() => handleDeleteStudent(u.id)} className="px-4 py-2 bg-red-50 text-red-600 text-xs font-bold rounded-lg hover:bg-red-100 transition-colors">
                                🗑️ Delete
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  {users.filter(u => u.role === "student").length === 0 && (
                    <div className="px-6 py-12 text-center text-gray-500">No students found.</div>
                  )}
                </div>
              </div>
            </div>
          )}

              {/* ─── DIRECT ASSIGN TAB ─── */}
              {activeTab === "direct-assign" && (
                <div className="p-6">
                  <div className="mb-6 flex items-center gap-3">
                    <div className="w-10 h-10 bg-rose-100 rounded-xl flex items-center justify-center text-rose-600 text-xl">🔗</div>
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">Direct Assignment</h3>
                      <p className="text-sm text-gray-500">Assign any tutor to any student — no requirement needed.</p>
                    </div>
                  </div>

                  {directSuccess && (
                    <div className="mb-6 p-4 bg-green-50 border border-green-200 text-green-700 font-bold rounded-xl text-sm">{directSuccess}</div>
                  )}

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                    <div className="bg-gray-50 rounded-2xl border border-gray-100 overflow-hidden">
                      <div className="p-4 border-b border-gray-100 bg-purple-50">
                        <h4 className="font-bold text-gray-900 mb-2">1. Select Student</h4>
                        <input type="text" placeholder="Search students..." value={directStudentSearch} onChange={e => setDirectStudentSearch(e.target.value)} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary focus:outline-none" />
                      </div>
                      <div className="divide-y divide-gray-100 max-h-80 overflow-y-auto">
                        {users.filter(u => u.role === "student").filter(u => { const s = directStudentSearch.toLowerCase(); return !directStudentSearch || u.name?.toLowerCase().includes(s) || u.email?.toLowerCase().includes(s) || u.phone?.includes(directStudentSearch); }).map(u => (
                          <div key={u.id} onClick={() => setDirectStudent(directStudent === u.id ? null : u.id)}
                            className={`px-4 py-3 cursor-pointer flex items-center gap-3 transition-colors ${directStudent === u.id ? "bg-purple-100 border-l-4 border-purple-500" : "hover:bg-gray-100"}`}>
                            <div className="w-8 h-8 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center font-black shrink-0">{u.name?.[0]?.toUpperCase() || "S"}</div>
                            <div className="min-w-0 flex-1">
                              <div className="font-bold text-gray-900 text-sm">{u.name || "N/A"}</div>
                              <div className="text-xs text-gray-500 truncate">{u.email} {u.phone ? `• ${u.phone}` : ""} {u.area ? `• ${u.area}` : ""}</div>
                              {u.grade && <div className="text-xs text-purple-600 font-semibold">{u.grade} {u.subjectsOfInterest ? `• ${u.subjectsOfInterest}` : ""}</div>}
                            </div>
                            {directStudent === u.id && <span className="text-purple-600 font-black text-lg">✓</span>}
                          </div>
                        ))}
                        {users.filter(u => u.role === "student").length === 0 && <div className="p-6 text-center text-gray-400 text-sm">No students found</div>}
                      </div>
                    </div>

                    <div className="bg-gray-50 rounded-2xl border border-gray-100 overflow-hidden">
                      <div className="p-4 border-b border-gray-100 bg-orange-50">
                        <h4 className="font-bold text-gray-900 mb-2">2. Select Tutor</h4>
                        <input type="text" placeholder="Search tutors..." value={directTutorSearch} onChange={e => setDirectTutorSearch(e.target.value)} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary focus:outline-none" />
                      </div>
                      <div className="divide-y divide-gray-100 max-h-80 overflow-y-auto">
                        {tutors.filter(t => { const s = directTutorSearch.toLowerCase(); return !directTutorSearch || t.name?.toLowerCase().includes(s) || t.area?.toLowerCase().includes(s) || t.subjects?.some(sub => sub.toLowerCase().includes(s)); }).map(t => (
                          <div key={t.id} onClick={() => setDirectTutor(directTutor === t.id ? null : t.id)}
                            className={`px-4 py-3 cursor-pointer flex items-center gap-3 transition-colors ${directTutor === t.id ? "bg-orange-100 border-l-4 border-orange-500" : "hover:bg-gray-100"}`}>
                            <div className="w-8 h-8 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center font-black shrink-0">{t.name?.[0]?.toUpperCase() || "T"}</div>
                            <div className="min-w-0 flex-1">
                              <div className="font-bold text-gray-900 text-sm flex items-center gap-2">
                                {t.name}
                                {t.isVerified && <span className="text-[10px] bg-green-100 text-green-700 px-1.5 py-0.5 rounded-full font-black">✓</span>}
                              </div>
                              <div className="text-xs text-gray-500">{t.phone} {t.area ? `• ${t.area}` : ""}</div>
                              <div className="text-xs text-orange-600 font-semibold truncate">{t.subjects?.slice(0, 3).join(", ")}</div>
                            </div>
                            {directTutor === t.id && <span className="text-orange-600 font-black text-lg">✓</span>}
                          </div>
                        ))}
                        {tutors.length === 0 && <div className="p-6 text-center text-gray-400 text-sm">No tutors found</div>}
                      </div>
                    </div>
                  </div>

                  {directStudent && directTutor && (() => {
                    const student = users.find(u => u.id === directStudent);
                    const tutor = tutors.find(t => t.id === directTutor);
                    return (
                      <div className="bg-gradient-to-br from-rose-50 to-pink-50 border border-rose-200 rounded-2xl p-6 mb-6">
                        <h4 className="font-bold text-gray-900 mb-4">🔗 Assigning <span className="text-purple-700">{student?.name}</span> → <span className="text-orange-700">{tutor?.name}</span></h4>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
                          <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Subject *</label>
                            <input type="text" placeholder="e.g. Mathematics" value={directForm.subject} onChange={e => setDirectForm({...directForm, subject: e.target.value})} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-rose-400 focus:outline-none" />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Monthly Fee (₹)</label>
                            <input type="number" placeholder="e.g. 2000" value={directForm.monthlyFee} onChange={e => setDirectForm({...directForm, monthlyFee: e.target.value})} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-rose-400 focus:outline-none" />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Notes</label>
                            <input type="text" placeholder="Optional notes..." value={directForm.notes} onChange={e => setDirectForm({...directForm, notes: e.target.value})} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-rose-400 focus:outline-none" />
                          </div>
                        </div>
                        <button onClick={handleDirectAssign} disabled={directLoading || !directForm.subject.trim()} className="px-6 py-3 bg-gradient-to-r from-rose-500 to-pink-600 text-white font-bold rounded-xl hover:shadow-lg transition-all disabled:opacity-50">
                          {directLoading ? "Creating..." : "✅ Create Assignment"}
                        </button>
                      </div>
                    );
                  })()}

                  {adminAssignments.length > 0 && (
                    <div>
                      <h4 className="font-bold text-gray-900 mb-4">Direct Assignments ({adminAssignments.length})</h4>
                      <div className="space-y-4">
                        {adminAssignments.map(a => (
                          <div key={a.id} className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
                            {/* Header row */}
                            <div className="flex flex-col sm:flex-row sm:items-center gap-3 p-4">
                              <div className="flex-1">
                                <div className="flex items-center gap-3 flex-wrap">
                                  <span className="font-bold text-gray-900">{a.studentName}</span>
                                  <svg className="w-4 h-4 text-rose-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                                  <span className="font-bold text-orange-700">{a.tutorName}</span>
                                  <span className="text-xs bg-rose-100 text-rose-700 font-bold px-2 py-0.5 rounded-full">{a.subject}</span>
                                  {a.monthlyFee && <span className="text-xs bg-green-100 text-green-700 font-bold px-2 py-0.5 rounded-full">₹{a.monthlyFee}/mo</span>}
                                  {(a.daysPerWeek || a.timing) && (
                                    <span className="text-xs bg-blue-100 text-blue-700 font-bold px-2 py-0.5 rounded-full">📋 Plan set</span>
                                  )}
                                </div>
                                <div className="text-xs text-gray-400 mt-1">{a.studentEmail} {a.studentPhone ? `• ${a.studentPhone}` : ""} • {formatDate(a.createdAt)}</div>
                                {a.notes && <div className="text-xs text-gray-500 italic mt-0.5">&quot;{a.notes}&quot;</div>}
                              </div>
                              <div className="flex items-center gap-2 shrink-0">
                                <button
                                  onClick={() => handleEditPlan(a)}
                                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors ${
                                    editingPlanId === a.id
                                      ? "bg-blue-500 text-white"
                                      : "bg-blue-50 text-blue-700 hover:bg-blue-100"
                                  }`}
                                >
                                  {editingPlanId === a.id ? "✕ Cancel" : "📋 Edit Plan"}
                                </button>
                                <button onClick={() => handleDeleteDirectAssignment(a.id)} className="px-3 py-1.5 text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors">Delete</button>
                              </div>
                            </div>

                            {/* Current plan summary (if set) */}
                            {editingPlanId !== a.id && (a.daysPerWeek || a.timing || a.scheduleDays || a.planNotes) && (
                              <div className="mx-4 mb-4 p-4 bg-blue-50/60 border border-blue-100 rounded-xl grid grid-cols-2 sm:grid-cols-4 gap-3">
                                {a.daysPerWeek && (
                                  <div>
                                    <div className="text-[10px] font-black text-blue-500 uppercase tracking-widest">Days/Week</div>
                                    <div className="text-sm font-bold text-gray-900">{a.daysPerWeek} days</div>
                                  </div>
                                )}
                                {a.scheduleDays && (
                                  <div>
                                    <div className="text-[10px] font-black text-blue-500 uppercase tracking-widest">Schedule</div>
                                    <div className="text-sm font-bold text-gray-900">{a.scheduleDays}</div>
                                  </div>
                                )}
                                {a.timing && (
                                  <div>
                                    <div className="text-[10px] font-black text-blue-500 uppercase tracking-widest">Timing</div>
                                    <div className="text-sm font-bold text-gray-900">{a.timing}</div>
                                  </div>
                                )}
                                {a.planSubjects && (
                                  <div>
                                    <div className="text-[10px] font-black text-blue-500 uppercase tracking-widest">Subjects</div>
                                    <div className="text-sm font-bold text-gray-900">{a.planSubjects}</div>
                                  </div>
                                )}
                                {a.planNotes && (
                                  <div className="col-span-2 sm:col-span-4">
                                    <div className="text-[10px] font-black text-blue-500 uppercase tracking-widest">Plan Notes</div>
                                    <div className="text-sm text-gray-700">{a.planNotes}</div>
                                  </div>
                                )}
                              </div>
                            )}

                            {/* Edit Plan Form */}
                            {editingPlanId === a.id && (
                              <div className="mx-4 mb-4 p-5 bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-2xl">
                                <h5 className="font-bold text-blue-900 mb-4 text-sm">📋 Teaching Plan for {a.studentName}</h5>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                                  <div>
                                    <label className="block text-xs font-black text-blue-600 uppercase tracking-widest mb-1">Days per Week</label>
                                    <input type="number" min="1" max="7" placeholder="e.g. 6" value={planForm.daysPerWeek} onChange={e => setPlanForm({...planForm, daysPerWeek: e.target.value})} className="w-full px-3 py-2 text-sm border border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-400 focus:outline-none bg-white" />
                                  </div>
                                  <div>
                                    <label className="block text-xs font-black text-blue-600 uppercase tracking-widest mb-1">Schedule Days</label>
                                    <input type="text" placeholder="e.g. Mon – Sat" value={planForm.scheduleDays} onChange={e => setPlanForm({...planForm, scheduleDays: e.target.value})} className="w-full px-3 py-2 text-sm border border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-400 focus:outline-none bg-white" />
                                  </div>
                                  <div>
                                    <label className="block text-xs font-black text-blue-600 uppercase tracking-widest mb-1">Timing</label>
                                    <input type="text" placeholder="e.g. 4:00 PM – 5:30 PM" value={planForm.timing} onChange={e => setPlanForm({...planForm, timing: e.target.value})} className="w-full px-3 py-2 text-sm border border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-400 focus:outline-none bg-white" />
                                  </div>
                                  <div>
                                    <label className="block text-xs font-black text-blue-600 uppercase tracking-widest mb-1">Subjects</label>
                                    <input type="text" placeholder="e.g. Mathematics, Science" value={planForm.planSubjects} onChange={e => setPlanForm({...planForm, planSubjects: e.target.value})} className="w-full px-3 py-2 text-sm border border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-400 focus:outline-none bg-white" />
                                  </div>
                                  <div className="sm:col-span-2">
                                    <label className="block text-xs font-black text-blue-600 uppercase tracking-widest mb-1">Plan Notes</label>
                                    <textarea rows={2} placeholder="e.g. Focus on CBSE board preparation, complete syllabus by March" value={planForm.planNotes} onChange={e => setPlanForm({...planForm, planNotes: e.target.value})} className="w-full px-3 py-2 text-sm border border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-400 focus:outline-none bg-white resize-none" />
                                  </div>
                                </div>
                                <button
                                  onClick={() => handleSavePlan(a.id)}
                                  disabled={planSaving}
                                  className="px-5 py-2.5 bg-blue-600 text-white text-xs font-bold rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50"
                                >
                                  {planSaving ? "Saving..." : "💾 Save Plan"}
                                </button>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Create User Modal */}
      {createUserOpen && (
        <div className="fixed inset-0 bg-gray-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl relative">
            <button onClick={() => setCreateUserOpen(false)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 text-xl">✕</button>
            <h3 className="text-xl font-bold text-gray-900 mb-6">Create New User</h3>
            <form onSubmit={handleCreateUser} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Full Name *</label>
                <input type="text" required value={newUserForm.name} onChange={e => setNewUserForm({...newUserForm, name: e.target.value})} className="w-full px-4 py-2 border rounded-xl" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email *</label>
                <input type="email" required value={newUserForm.email} onChange={e => setNewUserForm({...newUserForm, email: e.target.value})} className="w-full px-4 py-2 border rounded-xl" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Password *</label>
                <input type="password" required minLength="6" value={newUserForm.password} onChange={e => setNewUserForm({...newUserForm, password: e.target.value})} className="w-full px-4 py-2 border rounded-xl" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Role *</label>
                <select required value={newUserForm.role} onChange={e => setNewUserForm({...newUserForm, role: e.target.value})} className="w-full px-4 py-2 border rounded-xl">
                  <option value="student">Student / Parent</option>
                  <option value="tutor">Tutor</option>
                </select>
              </div>
              <button type="submit" disabled={userActionLoading} className="w-full mt-2 bg-indigo-600 text-white font-bold py-3 rounded-xl hover:bg-indigo-700 disabled:opacity-50">
                {userActionLoading ? "Creating..." : "Create User"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Reset Password Modal */}
      {resetPwdUser && (
        <div className="fixed inset-0 bg-gray-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-sm w-full shadow-2xl relative">
            <button onClick={() => setResetPwdUser(null)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 text-xl">✕</button>
            <h3 className="text-xl font-bold text-gray-900 mb-6">Reset Password</h3>
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">New Password *</label>
                <input type="text" required minLength="6" value={newPassword} onChange={e => setNewPassword(e.target.value)} className="w-full px-4 py-2 border rounded-xl" placeholder="At least 6 characters" />
              </div>
              <button type="submit" disabled={resetPwdLoading} className="w-full mt-2 bg-blue-600 text-white font-bold py-3 rounded-xl hover:bg-blue-700 disabled:opacity-50">
                {resetPwdLoading ? "Resetting..." : "Reset Password"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
