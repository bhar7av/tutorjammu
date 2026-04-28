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
  ADMIN_EMAILS,
} from "@/lib/firebase";

export default function AdminDashboard() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  
  const [activeTab, setActiveTab] = useState("analytics");
  const [tutors, setTutors] = useState([]);
  const [leads, setLeads] = useState([]);
  const [dataLoading, setDataLoading] = useState(true);

  const fetchData = async () => {
    setDataLoading(true);
    try {
      const [fetchedTutors, fetchedLeads] = await Promise.all([
        getTutors(),
        getRequirements(true),
      ]);
      setTutors(fetchedTutors);
      setLeads(fetchedLeads);
    } catch (error) {
      console.error("Error fetching admin data:", error);
    }
    setTimeout(() => setDataLoading(false), 0);
  };

  useEffect(() => {
    if (!authLoading) {
      if (!user || !ADMIN_EMAILS.includes(user.email)) {
        router.push("/");
      } else {
        setTimeout(() => fetchData(), 0);
      }
    }
  }, [user, authLoading, router]);

  const handleVerify = async (id, currentStatus) => {
    if (confirm(`Are you sure you want to ${currentStatus ? "unverify" : "verify"} this tutor?`)) {
      await verifyTutor(id, !currentStatus);
      fetchData(); // Refresh list
    }
  };

  const handleDeleteTutor = async (id) => {
    if (confirm("Are you sure you want to permanently delete this tutor?")) {
      await deleteTutor(id);
      fetchData();
    }
  };

  const handleDeleteLead = async (id) => {
    if (confirm("Are you sure you want to permanently delete this lead?")) {
      await deleteRequirement(id);
      fetchData();
    }
  };

  if (authLoading || (user && !ADMIN_EMAILS.includes(user.email))) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-10 h-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900">Admin Dashboard</h1>
            <p className="text-gray-500 mt-1">Super Admin Access: {ADMIN_EMAILS.join(", ")}</p>
          </div>
          
          <div className="flex gap-2 bg-white p-1 rounded-xl shadow-sm border border-gray-100">
            <button
              onClick={() => setActiveTab("tutors")}
              className={`px-6 py-2.5 rounded-lg text-sm font-bold transition-all ${
                activeTab === "tutors"
                  ? "bg-primary text-white shadow-md shadow-primary/20"
                  : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              Tutors ({tutors.length})
            </button>
            <button
              onClick={() => setActiveTab("leads")}
              className={`px-6 py-2.5 rounded-lg text-sm font-bold transition-all ${
                activeTab === "leads"
                  ? "bg-primary text-white shadow-md shadow-primary/20"
                  : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              Leads ({leads.length})
            </button>
            <button
              onClick={() => setActiveTab("analytics")}
              className={`px-6 py-2.5 rounded-lg text-sm font-bold transition-all ${
                activeTab === "analytics"
                  ? "bg-primary text-white shadow-md shadow-primary/20"
                  : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              Analytics
            </button>
          </div>
        </div>

        {/* Stats Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Total Tutors", value: tutors.length, icon: "👨‍🏫", color: "blue" },
            { label: "Total Leads", value: leads.length, icon: "📢", color: "purple" },
            { label: "Verified Tutors", value: tutors.filter(t => t.isVerified).length, icon: "✅", color: "green" },
            { label: "Active Leads", value: leads.filter(l => l.status !== "closed").length, icon: "⚡", color: "orange" },
          ].map((stat) => (
            <div key={stat.label} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
              <div className="text-2xl mb-1">{stat.icon}</div>
              <div className="text-2xl font-black text-gray-900">{stat.value}</div>
              <div className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">{stat.label}</div>
            </div>
          ))}
        </div>

        {activeTab === "analytics" && !dataLoading && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300 mb-10">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Demand by Area */}
              <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
                <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
                  📍 Demand Distribution (By Area)
                </h3>
                <div className="space-y-4">
                  {Object.entries(
                    leads.reduce((acc, l) => {
                      acc[l.area] = (acc[l.area] || 0) + 1;
                      return acc;
                    }, {})
                  )
                    .sort((a, b) => b[1] - a[1])
                    .slice(0, 5)
                    .map(([area, count]) => (
                      <div key={area} className="group">
                        <div className="flex justify-between items-center mb-1.5">
                          <span className="text-sm font-bold text-gray-700">{area}</span>
                          <span className="text-xs font-black text-primary bg-primary/10 px-2 py-0.5 rounded">{count} leads</span>
                        </div>
                        <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-primary rounded-full transition-all duration-1000" 
                            style={{ width: `${(count / (leads.length || 1)) * 100}%` }}
                          />
                        </div>
                      </div>
                    ))}
                </div>
              </div>

              {/* Popular Subjects */}
              <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
                <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
                  📚 Most Requested Subjects
                </h3>
                <div className="flex flex-wrap gap-3">
                  {Object.entries(
                    leads.reduce((acc, l) => {
                      acc[l.subject] = (acc[l.subject] || 0) + 1;
                      return acc;
                    }, {})
                  )
                    .sort((a, b) => b[1] - a[1])
                    .slice(0, 10)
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
              {activeTab === "tutors" ? (
                <table className="w-full text-left text-sm text-gray-600">
                  <thead className="bg-gray-50 text-gray-900 font-semibold border-b border-gray-100">
                    <tr>
                      <th className="px-6 py-4">Name</th>
                      <th className="px-6 py-4">Phone</th>
                      <th className="px-6 py-4">Area & Subjects</th>
                      <th className="px-6 py-4 text-center">Verified</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {tutors.map((tutor) => (
                      <tr key={tutor.id} className="hover:bg-gray-50/50">
                        <td className="px-6 py-4 font-medium text-gray-900">
                          {tutor.name}
                        </td>
                        <td className="px-6 py-4">{tutor.phone}</td>
                        <td className="px-6 py-4">
                          <div><span className="font-medium text-primary-dark">{tutor.area}</span></div>
                          <div className="text-xs mt-1 text-gray-500">{tutor.subjects?.join(", ")}</div>
                        </td>
                        <td className="px-6 py-4 text-center">
                          {tutor.isVerified ? (
                            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-green-100 text-green-600">
                              ✓
                            </span>
                          ) : (
                            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-gray-100 text-gray-400">
                              -
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-right space-x-3">
                          <button
                            onClick={() => handleVerify(tutor.id, tutor.isVerified)}
                            className={`text-xs font-bold ${
                              tutor.isVerified ? "text-orange-600 hover:text-orange-700" : "text-primary hover:text-primary-dark"
                            }`}
                          >
                            {tutor.isVerified ? "Unverify" : "Verify"}
                          </button>
                          <button
                            onClick={() => handleDeleteTutor(tutor.id)}
                            className="text-xs font-bold text-red-600 hover:text-red-700"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                    {tutors.length === 0 && (
                      <tr>
                        <td colSpan="5" className="px-6 py-8 text-center text-gray-500">No tutors found.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              ) : (
                <table className="w-full text-left text-sm text-gray-600">
                  <thead className="bg-gray-50 text-gray-900 font-semibold border-b border-gray-100">
                    <tr>
                      <th className="px-6 py-4">Student Name</th>
                      <th className="px-6 py-4">Phone</th>
                      <th className="px-6 py-4">Requirement</th>
                      <th className="px-6 py-4">Date</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {leads.map((lead) => (
                      <tr key={lead.id} className="hover:bg-gray-50/50">
                        <td className="px-6 py-4 font-medium text-gray-900">{lead.name}</td>
                        <td className="px-6 py-4">{lead.phone}</td>
                        <td className="px-6 py-4">
                          <div><span className="font-medium text-primary-dark">{lead.subject}</span> in <span className="font-medium">{lead.area}</span></div>
                          <div className="text-xs mt-1 text-gray-500">Class: {lead.class}</div>
                        </td>
                        <td className="px-6 py-4 text-xs text-gray-500">
                          {lead.createdAt ? new Date(lead.createdAt).toLocaleDateString() : "N/A"}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button
                            onClick={() => handleDeleteLead(lead.id)}
                            className="text-xs font-bold text-red-600 hover:text-red-700"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                    {leads.length === 0 && (
                      <tr>
                        <td colSpan="5" className="px-6 py-8 text-center text-gray-500">No leads found.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
