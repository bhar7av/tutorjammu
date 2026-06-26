"use client";

import { useState, useEffect, Suspense, useRef } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import TutorCard from "@/components/TutorCard";
import DemoRequestModal from "@/components/DemoRequestModal";
import { AREAS, SUBJECTS, CLASSES, SKILLS, TEACHING_MODES } from "@/lib/constants";
import { getTutors } from "@/lib/firebase";


function TutorListingContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [tutors, setTutors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [area, setArea] = useState(searchParams.get("area") || "");
  const [subject, setSubject] = useState(searchParams.get("subject") || "");
  const [studentClass, setStudentClass] = useState(searchParams.get("class") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "academic");
  const [mode, setMode] = useState(searchParams.get("mode") || "");
  const [selectedTutor, setSelectedTutor] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const isInitialMount = useRef(true);

  useEffect(() => {
    // Enforce region selection
    const currentRegion = typeof window !== "undefined" ? localStorage.getItem("tutorjammu_region") : null;
    if (!currentRegion) {
      router.push(`/?returnUrl=${encodeURIComponent(window.location.pathname + window.location.search)}`);
      return;
    }

    async function fetchTutors() {
      setLoading(true);
      try {
        const region = localStorage.getItem("tutorjammu_region");
        const data = await getTutors({ 
          area: area || "all", 
          subject: subject || "all",
          category: category || "all",
          mode: mode || "all",
          region: region
        });
        setTutors(data);
      } catch (err) {
        console.error("Failed to fetch tutors:", err);
        setTutors([]);
      }
      setLoading(false);
      isInitialMount.current = false;
    }
    fetchTutors();
  }, [area, subject, studentClass, category, mode, router]);

  // Client-side filtering for sample data
  const filtered = tutors.filter((t) => {
    if (area && !t.area?.toLowerCase().includes(area.toLowerCase())) return false;
    if (category === "academic") {
      if (t.category && t.category !== "academic") return false; // Hide skill tutors
      if (subject && !t.subjects?.some((s) => s.toLowerCase().includes(subject.toLowerCase()))) return false;
      if (studentClass && !t.classes?.some((c) => 
        c.toLowerCase() === studentClass.toLowerCase() || 
        c === "Open to all age groups"
      )) return false;
    } else {
      if (t.category !== "skill") return false; // Hide academic tutors
      if (subject && !t.skills?.some((s) => s.toLowerCase().includes(subject.toLowerCase()))) return false;
    }
    if (mode && mode !== "all") {
      if (t.mode === "Both") return true;
      if (t.mode !== mode) return false;
    }
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900">
          {category === "academic" ? "Find Home Tutors" : "Find Skills Experts"}
        </h1>
        <p className="mt-2 text-gray-500 text-lg">
          {category === "academic" 
            ? "Browse verified home tutors near you in Jammu and Kashmir"
            : "Learn baking, knitting, yoga and more from local experts"}
        </p>
      </div>

      {/* Category Tabs */}
      <div className="flex justify-center mb-8 px-4">
        <div className="inline-flex p-1.5 bg-gray-100 rounded-[2rem] border border-gray-200 shadow-inner overflow-x-auto no-scrollbar max-w-full">
          {[
            { id: "academic", label: "Academic Tutors", icon: "📚" },
            { id: "skill", label: "Skills & Hobbies", icon: "🎨" }
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => {
                setCategory(cat.id);
                setSubject("");
                setStudentClass("");
              }}
              className={`flex items-center gap-2 px-8 py-3 rounded-[1.8rem] text-sm font-bold transition-all duration-300 ${
                category === cat.id 
                  ? "bg-white text-primary shadow-sm scale-[1.02]" 
                  : "text-gray-500 hover:text-primary"
              }`}
            >
              <span>{cat.icon}</span>
              {cat.label}
            </button>
          ))}
        </div>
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
            <input 
              type="text" 
              value={area} 
              onChange={(e) => setArea(e.target.value)}
              placeholder="Search Area..."
              list="areas-datalist"
              className="w-full pl-10 pr-4 py-3 bg-gray-50 border-none rounded-xl text-sm font-bold text-gray-700 focus:outline-none focus:ring-2 focus:ring-primary transition-all placeholder:text-gray-400 placeholder:font-normal"
            />
            <datalist id="areas-datalist">
              {AREAS.map((a) => (<option key={a} value={a} />))}
            </datalist>
          </div>
        </div>

        {category === "academic" && (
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
        )}

        <div className="flex-1 relative">
          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 ml-1">
            {category === "academic" ? "Subject" : "Skill"}
          </label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-primary pointer-events-none">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </span>
            <select value={subject} onChange={(e) => setSubject(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-gray-50 border-none rounded-xl text-sm font-bold text-gray-700 appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary transition-all">
              <option value="">All {category === "academic" ? "Subjects" : "Skills"}</option>
              {(category === "academic" ? SUBJECTS : SKILLS).map((s) => (<option key={s} value={s}>{s}</option>))}
            </select>
          </div>
        </div>

        <div className="flex-1 relative">
          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 ml-1">Mode</label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-primary pointer-events-none">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9" />
              </svg>
            </span>
            <select value={mode} onChange={(e) => setMode(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-gray-50 border-none rounded-xl text-sm font-bold text-gray-700 appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary transition-all">
              <option value="">All Modes</option>
              {TEACHING_MODES.map((m) => (<option key={m} value={m}>{m}</option>))}
            </select>
          </div>
        </div>
        <div className="flex items-end">
          <button onClick={() => { setArea(""); setSubject(""); setStudentClass(""); setMode(""); }}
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
          <div className="flex items-center justify-between mb-6">
            <p className="text-sm font-medium text-gray-500">
              Showing <span className="text-gray-900 font-bold">{filtered.length}</span> tutor{filtered.length !== 1 ? "s" : ""} in Jammu and Kashmir
            </p>
          </div>
          {filtered.length === 0 ? (
            /* Empty State */
            <div className="text-center py-20 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200 px-4">
              <div className="text-6xl mb-4">🔍</div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">No tutors found for your search</h3>
              <p className="text-gray-500 mb-6 max-w-md mx-auto">
                {area ? `We couldn't find any tutors matching "${area}". Try clearing your Area filter to search everywhere!` : "Try adjusting your filters or check back later."}
              </p>
              <button onClick={() => { setArea(""); setSubject(""); setStudentClass(""); }}
                className="px-6 py-3 bg-primary text-white font-semibold rounded-xl hover:bg-primary-dark shadow-lg shadow-primary/30 transition-all hover:-translate-y-0.5">
                Clear All Filters
              </button>
            </div>
          ) : (
            /* Tutor Grid */
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filtered.map((tutor) => (
                <div key={tutor.id} className="h-full">
                  <TutorCard 
                    tutor={tutor} 
                    onRequestDemo={(t) => {
                      setSelectedTutor(t);
                      setIsModalOpen(true);
                    }}
                  />
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {selectedTutor && (
        <DemoRequestModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          tutor={selectedTutor}
        />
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
