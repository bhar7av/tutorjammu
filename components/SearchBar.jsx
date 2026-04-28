"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { AREAS, SUBJECTS, CLASSES, SKILLS } from "@/lib/constants";

function SearchableSelect({ label, value, onChange, options, icon, placeholder }) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const wrapperRef = useRef(null);

  // Filter options based on search text
  const filteredOptions = options.filter(option =>
    option.toLowerCase().includes(search.toLowerCase())
  );

  // Sync search text with selected value when dropdown is closed
  useEffect(() => {
    if (!isOpen && search !== (value || "")) {
      setTimeout(() => setSearch(value || ""), 0);
    }
  }, [value, isOpen, search]);

  // Handle click outside to close
  useEffect(() => {
    function handleClickOutside(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative flex-1 group" ref={wrapperRef}>
      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-primary group-focus-within:scale-110 transition-transform pointer-events-none z-10">
        {icon}
      </span>
      <input
        type="text"
        value={isOpen ? search : (value || "")}
        onChange={(e) => {
          const val = e.target.value;
          setSearch(val);
          onChange(val); // Capture typed value
          setIsOpen(true);
        }}
        onFocus={() => {
          setSearch("");
          setIsOpen(true);
        }}
        placeholder={placeholder}
        className="w-full pl-12 pr-4 py-4 bg-white/90 border border-transparent rounded-2xl text-sm font-bold text-gray-700 focus:outline-none focus:ring-2 focus:ring-primary shadow-sm hover:shadow-md transition-all placeholder:text-gray-400 placeholder:font-medium"
      />
      
      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-xl border border-gray-100 max-h-60 overflow-y-auto z-50 py-2 animate-in fade-in slide-in-from-top-2 duration-200">
          {filteredOptions.length > 0 ? (
            filteredOptions.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => {
                  onChange(option);
                  setSearch(option);
                  setIsOpen(false);
                }}
                className={`w-full text-left px-5 py-3 text-sm font-bold transition-colors hover:bg-indigo-50 hover:text-primary ${
                  value === option ? "text-primary bg-indigo-50/50" : "text-gray-600"
                }`}
              >
                {label === "Class" ? (option.includes("Pre") ? option : `Class ${option}`) : option}
              </button>
            ))
          ) : (
            label !== "Subject" && <div className="px-5 py-3 text-sm text-gray-400 italic">No results found</div>
          )}
        </div>
      )}
    </div>
  );
}

export default function SearchBar({ initialArea = "", initialSubject = "", initialClass = "", initialCategory = "academic" }) {
  const router = useRouter();
  const [category, setCategory] = useState(initialCategory);
  const [area, setArea] = useState(initialArea);
  const [subject, setSubject] = useState(initialSubject);
  const [studentClass, setStudentClass] = useState(initialClass);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    params.set("category", category);
    if (area) params.set("area", area);
    if (subject) params.set("subject", subject);
    if (category === "academic" && studentClass) params.set("class", studentClass);
    router.push(`/tutors?${params.toString()}`);
  };

  return (
    <div className="w-full max-w-4xl space-y-6">
      {/* Category Toggle */}
      <div className="flex justify-center sm:justify-start">
        <div className="inline-flex p-1 bg-white/50 backdrop-blur-md rounded-2xl border border-white shadow-sm overflow-hidden">
          {[
            { id: "academic", label: "Academic", icon: "📚" },
            { id: "skill", label: "Skills / Hobbies", icon: "🎨" }
          ].map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 ${
                category === cat.id 
                  ? "bg-primary text-white shadow-lg shadow-primary/30" 
                  : "text-gray-500 hover:text-primary hover:bg-white/50"
              }`}
            >
              <span>{cat.icon}</span>
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-4 w-full">
        <SearchableSelect
          label="Area"
          value={area}
          onChange={setArea}
          options={AREAS}
          placeholder="Select Area"
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          }
        />

        {category === "academic" && (
          <SearchableSelect
            label="Class"
            value={studentClass}
            onChange={setStudentClass}
            options={CLASSES}
            placeholder="Select Class"
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path d="M12 14l9-5-9-5-9 5 9 5z" />
                <path d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14zm-4 6v-7.5l4-2.222" />
              </svg>
            }
          />
        )}

        <SearchableSelect
          label={category === "academic" ? "Subject" : "Skill"}
          value={subject}
          onChange={setSubject}
          options={category === "academic" ? SUBJECTS : SKILLS}
          placeholder={category === "academic" ? "Select Subject" : "Select Skill"}
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
          }
        />

        <button type="submit"
          className={`px-10 py-4 text-white font-bold rounded-2xl shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex items-center justify-center gap-2 shrink-0 ${
            category === "academic" ? "bg-primary shadow-primary/30 hover:shadow-primary/40" : "bg-purple-600 shadow-purple-200 hover:shadow-purple-300"
          }`}>
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          Search {category === "academic" ? "Tutors" : "Experts"}
        </button>
      </form>
    </div>
  );
}
