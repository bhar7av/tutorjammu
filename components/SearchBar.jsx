"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AREAS, SUBJECTS } from "@/lib/constants";

export default function SearchBar({ initialArea = "", initialSubject = "" }) {
  const router = useRouter();
  const [area, setArea] = useState(initialArea);
  const [subject, setSubject] = useState(initialSubject);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (area) params.set("area", area);
    if (subject) params.set("subject", subject);
    router.push(`/tutors?${params.toString()}`);
  };

  return (
    <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-4 w-full max-w-4xl">
      <div className="relative flex-1 group">
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-primary group-focus-within:scale-110 transition-transform pointer-events-none">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </span>
        <select value={area} onChange={(e) => setArea(e.target.value)}
          className="w-full pl-12 pr-4 py-4 bg-white/90 border border-transparent rounded-2xl text-sm font-bold text-gray-700 appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary shadow-sm hover:shadow-md transition-all">
          <option value="">All Areas</option>
          {AREAS.map((a) => (<option key={a} value={a}>{a}</option>))}
        </select>
      </div>
      <div className="relative flex-1 group">
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-primary group-focus-within:scale-110 transition-transform pointer-events-none">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
        </span>
        <select value={subject} onChange={(e) => setSubject(e.target.value)}
          className="w-full pl-12 pr-4 py-4 bg-white/90 border border-transparent rounded-2xl text-sm font-bold text-gray-700 appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary shadow-sm hover:shadow-md transition-all">
          <option value="">All Subjects</option>
          {SUBJECTS.map((s) => (<option key={s} value={s}>{s}</option>))}
        </select>
      </div>
      <button type="submit"
        className="px-10 py-4 bg-primary text-white font-bold rounded-2xl shadow-lg shadow-primary/30 hover:shadow-xl hover:shadow-primary/40 hover:-translate-y-1 transition-all duration-300 flex items-center justify-center gap-2 shrink-0">
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        Search Tutors
      </button>
    </form>
  );
}
