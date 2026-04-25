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
    <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3 w-full max-w-2xl">
      <div className="relative flex-1">
        <select value={area} onChange={(e) => setArea(e.target.value)}
          className="w-full pl-4 pr-4 py-3.5 bg-white border border-gray-200 rounded-xl text-sm text-gray-700 appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm">
          <option value="">All Areas</option>
          {AREAS.map((a) => (<option key={a} value={a}>{a}</option>))}
        </select>
      </div>
      <div className="relative flex-1">
        <select value={subject} onChange={(e) => setSubject(e.target.value)}
          className="w-full pl-4 pr-4 py-3.5 bg-white border border-gray-200 rounded-xl text-sm text-gray-700 appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm">
          <option value="">All Subjects</option>
          {SUBJECTS.map((s) => (<option key={s} value={s}>{s}</option>))}
        </select>
      </div>
      <button type="submit"
        className="px-8 py-3.5 bg-gradient-to-r from-primary to-primary-dark text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-primary/30 hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center gap-2 shrink-0">
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        Find Tutors
      </button>
    </form>
  );
}
