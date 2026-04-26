"use client";

import { useState, useEffect } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import { getRequirements, markInterest } from "@/lib/firebase";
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

// Sample data to show when Firebase fails or is not connected
const SAMPLE_LEADS = [
  {
    id: "lead1",
    name: "Ravi Kumar",
    class: "10th",
    subject: "Mathematics",
    area: "Gandhi Nagar",
    budget: "₹2500/month",
    phone: "9876543210",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), // 2 hours ago
  },
  {
    id: "lead2",
    name: "Sneha Sharma",
    class: "12th",
    subject: "Physics",
    area: "Trikuta Nagar",
    budget: "₹3000/month",
    phone: "9876543211",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), // 1 day ago
  },
];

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

  useEffect(() => {
    async function fetchLeads() {
      setLoading(true);
      try {
        const { getTutorByUserId } = await import("@/lib/firebase");
        const [data, tutor] = await Promise.all([
          getRequirements(),
          user ? getTutorByUserId(user.uid) : null
        ]);
        setLeads(data.length > 0 ? data : SAMPLE_LEADS);
        setTutorData(tutor);
      } catch (err) {
        setLeads(SAMPLE_LEADS);
      }
      setLoading(false);
    }
    fetchLeads();
  }, []);

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const filteredLeads = leads.filter((lead) => {
    if (filters.area && lead.area !== filters.area) return false;
    if (filters.subject && !lead.subject?.toLowerCase().includes(filters.subject.toLowerCase())) return false;
    if (filters.class && lead.class !== filters.class) return false;
    return true;
  });

  const handleWhatsApp = (phone, subject, className) => {
    if (!phone) return;
    // Format number to include country code if missing
    let formattedPhone = phone.toString().replace(/\D/g, "");
    if (formattedPhone.length === 10) {
      formattedPhone = "91" + formattedPhone;
    }
    const message = `Hello! I am a tutor from Tutor Nest. I saw your requirement for Class ${className} ${subject}. Are you still looking for a tutor?`;
    window.open(`https://wa.me/${formattedPhone}?text=${encodeURIComponent(message)}`, "_blank");
  };

  const handleInterest = async (leadId) => {
    if (!user) return;
    setInterestLoading(prev => ({ ...prev, [leadId]: true }));
    try {
      await markInterest(leadId, user.uid);
      // Update local state
      setLeads(prevLeads => prevLeads.map(l => 
        l.id === leadId ? { ...l, interestedTutors: [...(l.interestedTutors || []), user.uid] } : l
      ));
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
          <p className="mt-2 text-gray-500 text-lg">Connect directly with students looking for tutors in your area.</p>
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
                  
                  return (
                    <div
                      key={lead.id}
                      className={`bg-white rounded-2xl p-6 shadow-sm border transition-all duration-300 flex flex-col relative overflow-hidden ${
                        isMatch ? "border-primary-light ring-2 ring-primary/5" : "border-gray-100 hover:shadow-xl hover:-translate-y-1"
                      }`}
                    >
                      {isMatch && (
                        <div className="absolute top-0 right-0 px-3 py-1 bg-primary text-white text-[10px] font-black uppercase tracking-widest rounded-bl-xl shadow-md">
                          🔥 Match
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

                    {/* Details */}
                    <div className="space-y-2 mb-6 flex-1">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <span className="text-gray-400">📍</span>
                        <span className="font-medium text-gray-900">{lead.area}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <span className="text-gray-400">👤</span>
                        <span>{lead.name}</span>
                      </div>
                      {lead.budget && (
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <span className="text-gray-400">💰</span>
                          <span className="font-medium text-green-700 bg-green-50 px-2 py-0.5 rounded-md">
                            Budget: {lead.budget}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* CTA Buttons */}
                    <div className="space-y-3">
                      <button
                        onClick={() => handleInterest(lead.id)}
                        disabled={interestLoading[lead.id] || lead.interestedTutors?.includes(user?.uid)}
                        className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl font-bold transition-all duration-200 ${
                          lead.interestedTutors?.includes(user?.uid)
                            ? "bg-indigo-50 text-primary-dark cursor-default"
                            : "bg-indigo-600 text-white shadow-lg shadow-indigo-100 hover:bg-indigo-700 hover:-translate-y-0.5"
                        }`}
                      >
                        {interestLoading[lead.id] ? (
                          <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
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
                      
                      <button
                        onClick={() => handleWhatsApp(lead.phone, lead.subject, lead.class)}
                        className="w-full flex items-center justify-center gap-2 py-3 bg-green-500 text-white font-bold rounded-xl shadow-lg shadow-green-100 hover:bg-green-600 hover:-translate-y-0.5 transition-all duration-200"
                      >
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/>
                        </svg>
                        Contact via WhatsApp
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
