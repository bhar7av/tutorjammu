"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import TutorCard from "@/components/TutorCard";
import { AREAS, SUBJECTS, CLASSES } from "@/lib/constants";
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
  const [studentClass, setStudentClass] = useState(searchParams.get("class") || "");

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
  }, [area, subject, studentClass]);

  // Client-side filtering for sample data
  const filtered = tutors.filter((t) => {
    if (area && t.area !== area) return false;
    if (subject && !t.subjects?.some((s) => s.toLowerCase() === subject.toLowerCase())) return false;
    if (studentClass && !t.classes?.some((c) => c.toLowerCase() === studentClass.toLowerCase())) return false;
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
      <div className="flex flex-col sm:flex-row gap-4 mb-8 p-5 bg-white rounded-2xl border border-gray-100 shadow-sm">
        <div className="flex-1 relative">
          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 ml-1">Area</label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-primary pointer-events-none">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </span>
            <select value={area} onChange={(e) => setArea(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-gray-50 border-none rounded-xl text-sm font-bold text-gray-700 appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary transition-all">
              <option value="">All Areas</option>
              {AREAS.map((a) => (<option key={a} value={a}>{a}</option>))}
            </select>
          </div>
        </div>
        <div className="flex-1 relative">
          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 ml-1">Class</label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-primary pointer-events-none">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path d="M12 14l9-5-9-5-9 5 9 5z" />
                <path d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14zm-4 6v-7.5l4-2.222" />
              </svg>
            </span>
            <select value={studentClass} onChange={(e) => setStudentClass(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-gray-50 border-none rounded-xl text-sm font-bold text-gray-700 appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary transition-all">
              <option value="">All Classes</option>
              {CLASSES.map((c) => (<option key={c} value={c}>{c.includes("Pre") ? c : `Class ${c}`}</option>))}
            </select>
          </div>
        </div>
        <div className="flex-1 relative">
          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 ml-1">Subject</label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-primary pointer-events-none">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </span>
            <select value={subject} onChange={(e) => setSubject(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-gray-50 border-none rounded-xl text-sm font-bold text-gray-700 appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary transition-all">
              <option value="">All Subjects</option>
              {SUBJECTS.map((s) => (<option key={s} value={s}>{s}</option>))}
            </select>
          </div>
        </div>
        <div className="flex items-end">
          <button onClick={() => { setArea(""); setSubject(""); setStudentClass(""); }}
            className="px-6 py-3 text-sm font-bold text-gray-500 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all">
            Clear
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
              <button onClick={() => { setArea(""); setSubject(""); setStudentClass(""); }}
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
