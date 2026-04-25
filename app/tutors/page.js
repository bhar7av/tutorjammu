"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import TutorCard from "@/components/TutorCard";
import { AREAS, SUBJECTS } from "@/lib/constants";
import { getTutors } from "@/lib/firebase";

// Sample data for demo (used when Firebase isn't configured)
const SAMPLE_TUTORS = [
  {
    id: "1", name: "Rajesh Sharma", subjects: ["Mathematics", "Physics"], classes: ["9th", "10th", "11th", "12th"],
    area: "Gandhi Nagar", phone: "9876543210", whatsapp: "9876543210", experience: "5-10 years",
    qualification: "M.Sc Physics", rating: 4.8,
  },
  {
    id: "2", name: "Priya Gupta", subjects: ["English", "Hindi"], classes: ["6th", "7th", "8th", "9th", "10th"],
    area: "Trikuta Nagar", phone: "9876543211", whatsapp: "9876543211", experience: "3-5 years",
    qualification: "MA English", rating: 4.5,
  },
  {
    id: "3", name: "Amit Kumar", subjects: ["Science", "Mathematics"], classes: ["6th", "7th", "8th"],
    area: "Janipur", phone: "9876543212", whatsapp: "9876543212", experience: "1-2 years",
    qualification: "B.Sc Mathematics", rating: 4.2,
  },
  {
    id: "4", name: "Sunita Devi", subjects: ["Chemistry", "Biology"], classes: ["11th", "12th"],
    area: "Bakshi Nagar", phone: "9876543213", whatsapp: "9876543213", experience: "10+ years",
    qualification: "Ph.D Chemistry", rating: 5.0,
  },
  {
    id: "5", name: "Vikram Singh", subjects: ["Computer Science", "Mathematics"], classes: ["9th", "10th", "11th", "12th"],
    area: "Talab Tillo", phone: "9876543214", whatsapp: "9876543214", experience: "3-5 years",
    qualification: "B.Tech CSE", rating: 4.6,
  },
  {
    id: "6", name: "Neha Choudhary", subjects: ["Accountancy", "Economics", "Business Studies"], classes: ["11th", "12th"],
    area: "Gandhi Nagar", phone: "9876543215", whatsapp: "9876543215", experience: "5-10 years",
    qualification: "M.Com, B.Ed", rating: 4.9,
  },
];

function TutorListingContent() {
  const searchParams = useSearchParams();
  const [tutors, setTutors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [area, setArea] = useState(searchParams.get("area") || "");
  const [subject, setSubject] = useState(searchParams.get("subject") || "");

  useEffect(() => {
    async function fetchTutors() {
      // Quick Win: Cache on Client
      const cachedData = localStorage.getItem("tutors_cache");
      if (cachedData) {
        try {
          const { data, timestamp } = JSON.parse(cachedData);
          // Use cache if it's less than 10 minutes old
          if (Date.now() - timestamp < 600000) {
            setTutors(data);
            setLoading(false);
            // Optionally still fetch in background to keep it fresh (SWR pattern)
          }
        } catch (e) {
          console.error("Cache parse error", e);
        }
      }

      if (!cachedData || loading) {
        setLoading(true);
      }

      try {
        const data = await getTutors({ area: area || "all", subject: subject || "all" });
        const tutorsData = data.length > 0 ? data : SAMPLE_TUTORS;
        setTutors(tutorsData);
        
        // Cache the result if no filters are applied (for maximum reuse)
        if (!area && !subject) {
          localStorage.setItem("tutors_cache", JSON.stringify({
            data: tutorsData,
            timestamp: Date.now()
          }));
        }
      } catch {
        setTutors(SAMPLE_TUTORS);
      }
      setLoading(false);
    }
    fetchTutors();
  }, [area, subject]);

  // Client-side filtering for sample data
  const filtered = tutors.filter((t) => {
    if (area && t.area !== area) return false;
    if (subject && !t.subjects?.some((s) => s.toLowerCase() === subject.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900">Find Tutors</h1>
        <p className="mt-2 text-gray-500 text-lg">Browse verified tutors near you in Jammu</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-8 p-4 bg-gray-50 rounded-2xl border border-gray-100">
        <div className="flex-1">
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Area</label>
          <select value={area} onChange={(e) => setArea(e.target.value)}
            className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm text-gray-700 appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary">
            <option value="">All Areas</option>
            {AREAS.map((a) => (<option key={a} value={a}>{a}</option>))}
          </select>
        </div>
        <div className="flex-1">
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Subject</label>
          <select value={subject} onChange={(e) => setSubject(e.target.value)}
            className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm text-gray-700 appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary">
            <option value="">All Subjects</option>
            {SUBJECTS.map((s) => (<option key={s} value={s}>{s}</option>))}
          </select>
        </div>
        <div className="flex items-end">
          <button onClick={() => { setArea(""); setSubject(""); }}
            className="px-6 py-3 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors">
            Clear Filters
          </button>
        </div>
      </div>

      {/* Loading Skeletons */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="bg-white rounded-2xl border border-gray-100 p-6">
              <div className="flex items-start gap-4 mb-4">
                <div className="w-14 h-14 rounded-xl skeleton" />
                <div className="flex-1">
                  <div className="h-5 w-32 skeleton mb-2" />
                  <div className="h-4 w-24 skeleton" />
                </div>
              </div>
              <div className="h-4 w-full skeleton mb-2" />
              <div className="h-4 w-3/4 skeleton mb-4" />
              <div className="h-12 w-full skeleton" />
            </div>
          ))}
        </div>
      ) : (
        <>
          <p className="text-sm text-gray-500 mb-6">
            {filtered.length} tutor{filtered.length !== 1 ? "s" : ""} found
          </p>
          {filtered.length === 0 ? (
            /* Empty State */
            <div className="text-center py-20">
              <div className="text-6xl mb-4">🔍</div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">No tutors found</h3>
              <p className="text-gray-500 mb-6">Try adjusting your filters or check back later.</p>
              <button onClick={() => { setArea(""); setSubject(""); }}
                className="px-6 py-3 bg-primary text-white font-semibold rounded-xl hover:bg-primary-dark transition-colors">
                Clear All Filters
              </button>
            </div>
          ) : (
            /* Tutor Grid */
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((tutor) => (
                <TutorCard key={tutor.id} tutor={tutor} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function TutorsPage() {
  return (
    <Suspense fallback={
      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="h-10 w-48 skeleton mb-4" />
        <div className="h-6 w-64 skeleton mb-8" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3].map(i => <div key={i} className="h-64 skeleton rounded-2xl" />)}
        </div>
      </div>
    }>
      <TutorListingContent />
    </Suspense>
  );
}
