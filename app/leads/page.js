"use client";

import { useState, useEffect } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import { getRequirements, markInterest, createAdminNotification } from "@/lib/firebase";
import { AREAS, SUBJECTS, CLASSES } from "@/lib/constants";
import { useAuth } from "@/components/AuthContext";

function formatTimeAgo(dateString) {
  if (!dateString) return "Recently";
  const date = new Date(dateString);
  const now = new Date();
  const seconds = Math.round((now - date) / 1000);
  const minutes = Math.round(seconds / 60);
  const hours = Math.round(minutes / 60);
  const days = Math.round(hours / 24);

  if (seconds < 60) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days === 1) return "Yesterday";
  return `${days}d ago`;
}

function anonymizeName(name) {
  if (!name) return "A Student";
  const firstName = name.split(" ")[0];
  return firstName;
}


function LeadsContent() {
  const { user } = useAuth();
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [interestLoading, setInterestLoading] = useState({});
  const [filters, setFilters] = useState({
    area: "",
    subject: "",
    class: "",
  });
  const [tutorData, setTutorData] = useState(null);
  const [assignments, setAssignments] = useState([]);

  useEffect(() => {
    async function fetchLeads() {
      setLoading(true);
      try {
        const { getTutorByUserId, getTutorAssignments } = await import("@/lib/firebase");
        const [data, tutor] = await Promise.all([
          getRequirements(),
          user ? getTutorByUserId(user.uid) : null
        ]);
        const tutorAssignments = user ? await getTutorAssignments(user.uid) : [];
        setLeads(data);
        setTutorData(tutor);
        setAssignments(tutorAssignments);
      } catch (err) {
        setLeads([]);
      }
      setLoading(false);
    }
    fetchLeads();
  }, [user]);

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const filteredLeads = leads.filter((lead) => {
    if (filters.area && lead.area !== filters.area) return false;
    if (filters.subject && !lead.subject?.toLowerCase().includes(filters.subject.toLowerCase())) return false;
    if (filters.class && lead.class !== filters.class) return false;
    return true;
  });

  const handleInterest = async (leadId) => {
    if (!user) return;
    setInterestLoading(prev => ({ ...prev, [leadId]: true }));
    try {
      await markInterest(leadId, user.uid);
      // Update local state
      setLeads(prevLeads => prevLeads.map(l => 
        l.id === leadId ? { ...l, interestedTutors: [...(l.interestedTutors || []), user.uid] } : l
      ));
      
      const leadDetails = leads.find(l => l.id === leadId);
      if (tutorData && leadDetails) {
        await createAdminNotification(
          "tutor_interest",
          `Tutor ${tutorData.name} is interested in ${anonymizeName(leadDetails.name)}'s ${leadDetails.subject} lead in ${leadDetails.area}.`,
          { leadId, tutorId: user.uid }
        );
      }
    } catch (err) {
      console.error("Failed to mark interest", err);
    }
    setInterestLoading(prev => ({ ...prev, [leadId]: false }));
  };

  return (
    <div className="min-h-screen bg-gray-50 py-10 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900">Student Leads</h1>
          <p className="mt-2 text-gray-500 text-lg">Browse student requirements and express your interest. Our team will connect you.</p>
        </div>

        {/* Info Banner */}
        <div className="mb-6 p-4 bg-indigo-50 border border-indigo-100 rounded-2xl flex items-start gap-3">
          <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center shrink-0 mt-0.5">
            <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-semibold text-primary-dark">How it works</p>
            <p className="text-xs text-gray-600 mt-0.5">
              Click &quot;I&apos;m Interested&quot; on any lead that matches your profile. Our admin team will review and connect you with the student if selected.
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <div>
            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 ml-1">Area</label>
            <select name="area" value={filters.area} onChange={handleFilterChange}
              className="w-full px-4 py-2.5 bg-gray-50 border-none rounded-xl text-sm font-semibold focus:ring-2 focus:ring-primary">
              <option value="">All Areas</option>
              {AREAS.map((a) => (<option key={a} value={a}>{a}</option>))}
            </select>
          </div>
          <div>
            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 ml-1">Class</label>
            <select name="class" value={filters.class} onChange={handleFilterChange}
              className="w-full px-4 py-2.5 bg-gray-50 border-none rounded-xl text-sm font-semibold focus:ring-2 focus:ring-primary">
              <option value="">All Classes</option>
              {CLASSES.map((c) => (<option key={c} value={c}>{c.includes("Pre") ? c : `Class ${c}`}</option>))}
            </select>
          </div>
          <div>
            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 ml-1">Subject</label>
            <input type="text" name="subject" value={filters.subject} onChange={handleFilterChange} placeholder="Search subject..."
              className="w-full px-4 py-2.5 bg-gray-50 border-none rounded-xl text-sm font-semibold focus:ring-2 focus:ring-primary" />
          </div>
        </div>

        {/* Loading Skeletons */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <div className="h-5 w-32 skeleton mb-2" />
                    <div className="h-4 w-24 skeleton" />
                  </div>
                  <div className="w-10 h-10 rounded-full skeleton" />
                </div>
                <div className="space-y-3 mb-6">
                  <div className="h-4 w-full skeleton" />
                  <div className="h-4 w-5/6 skeleton" />
                </div>
                <div className="h-12 w-full skeleton rounded-xl" />
              </div>
            ))}
          </div>
        ) : (
          <>
            {/* ASSIGNMENTS SECTION */}
            {assignments.length > 0 && (
              <div className="mb-12">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-green-600">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                  </div>
                  <h2 className="text-2xl font-extrabold text-gray-900">Your Assignments</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {assignments.map((assignment) => (
                    <div key={assignment.id} className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-6 shadow-sm border border-green-200 relative overflow-hidden ring-1 ring-green-500/20">
                      <div className="absolute top-0 right-0 px-3 py-1 bg-green-600 text-white text-[10px] font-black uppercase tracking-widest rounded-bl-xl shadow-md">
                        {assignment.type === "demo" ? "DEMO REQUEST" : "LEAD ASSIGNED"}
                      </div>
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white text-green-700 rounded-full text-xs font-bold mb-2 shadow-sm border border-green-100">
                            {assignment.class ? `Class ${assignment.class}` : "Student"}
                          </div>
                          <h3 className="text-xl font-bold text-gray-900 leading-tight">
                            {assignment.subject || "General Inquiry"}
                          </h3>
                        </div>
                      </div>
                      <div className="space-y-2 mb-6">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <span className="text-gray-400">👤</span>
                          <span className="font-semibold text-gray-900">{assignment.name}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <span className="text-gray-400">📞</span>
                          <span className="font-mono font-bold text-gray-900">{assignment.phone}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <span className="text-gray-400">📍</span>
                          <span>{assignment.area}</span>
                        </div>
                        {assignment.budget && (
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <span className="text-gray-400">💰</span>
                            <span className="font-medium text-green-700">Budget: {assignment.budget}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center gap-3 mb-6">
              <h2 className="text-2xl font-extrabold text-gray-900">Available Leads</h2>
            </div>
            <p className="text-sm text-gray-500 mb-6 font-medium">
              Showing {filteredLeads.length} available lead{filteredLeads.length !== 1 ? "s" : ""}
            </p>

            {filteredLeads.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-2xl border border-gray-100">
                <div className="text-6xl mb-4">🔍</div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">No matching leads</h3>
                <p className="text-gray-500">Try adjusting your filters to see more results.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredLeads.map((lead) => {
                  const isMatch = tutorData && (
                    lead.area === tutorData.area || 
                    tutorData.subjects?.some(s => lead.subject?.toLowerCase().includes(s.toLowerCase()))
                  );
                  const isAssigned = lead.status === "assigned";
                  
                  return (
                    <div
                      key={lead.id}
                      className={`bg-white rounded-2xl p-6 shadow-sm border transition-all duration-300 flex flex-col relative overflow-hidden ${
                        isAssigned ? "border-green-200 opacity-75" :
                        isMatch ? "border-primary-light ring-2 ring-primary/5" : "border-gray-100 hover:shadow-xl hover:-translate-y-1"
                      }`}
                    >
                      {isMatch && !isAssigned && (
                        <div className="absolute top-0 right-0 px-3 py-1 bg-primary text-white text-[10px] font-black uppercase tracking-widest rounded-bl-xl shadow-md">
                          🔥 Match
                        </div>
                      )}
                      {isAssigned && (
                        <div className="absolute top-0 right-0 px-3 py-1 bg-green-600 text-white text-[10px] font-black uppercase tracking-widest rounded-bl-xl shadow-md">
                          ✅ Assigned
                        </div>
                      )}
                    {/* Top Section */}
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-50 text-primary-dark rounded-full text-xs font-bold mb-2">
                          Class {lead.class}
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 leading-tight">
                          {lead.subject}
                        </h3>
                      </div>
                      <div className="text-right">
                        <span className="text-xs text-gray-400 font-medium">
                          {formatTimeAgo(lead.createdAt)}
                        </span>
                      </div>
                    </div>

                    {/* Details — No phone, anonymized name */}
                    <div className="space-y-2 mb-6 flex-1">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <span className="text-gray-400">📍</span>
                        <span className="font-medium text-gray-900">{lead.area}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <span className="text-gray-400">👤</span>
                        <span>{anonymizeName(lead.name)} from {lead.area}</span>
                      </div>
                      {lead.budget && (
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <span className="text-gray-400">💰</span>
                          <span className="font-medium text-green-700 bg-green-50 px-2 py-0.5 rounded-md">
                            Budget: {lead.budget}
                          </span>
                        </div>
                      )}
                      {lead.mode && (
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <span className="text-gray-400">🎯</span>
                          <span className="text-gray-700">{lead.mode} mode</span>
                        </div>
                      )}
                      {lead.interestedTutors?.length > 0 && (
                        <div className="flex items-center gap-2 text-sm text-gray-500">
                          <span className="text-gray-400">🙋</span>
                          <span>{lead.interestedTutors.length} tutor{lead.interestedTutors.length !== 1 ? "s" : ""} interested</span>
                        </div>
                      )}
                    </div>

                    {/* CTA — Only Interest Button */}
                    <div>
                      <button
                        onClick={() => handleInterest(lead.id)}
                        disabled={interestLoading[lead.id] || lead.interestedTutors?.includes(user?.uid) || isAssigned}
                        className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl font-bold transition-all duration-200 ${
                          isAssigned
                            ? "bg-gray-100 text-gray-400 cursor-default"
                            : lead.interestedTutors?.includes(user?.uid)
                            ? "bg-indigo-50 text-primary-dark cursor-default"
                            : "bg-indigo-600 text-white shadow-lg shadow-indigo-100 hover:bg-indigo-700 hover:-translate-y-0.5"
                        }`}
                      >
                        {interestLoading[lead.id] ? (
                          <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : isAssigned ? (
                          <>
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                            </svg>
                            Tutor Assigned
                          </>
                        ) : lead.interestedTutors?.includes(user?.uid) ? (
                          <>
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                            Marked as Interested
                          </>
                        ) : (
                          <>
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                            </svg>
                            I&apos;m Interested
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default function LeadsPage() {
  return (
    <ProtectedRoute requiredRole="tutor">
      <LeadsContent />
    </ProtectedRoute>
  );
}
