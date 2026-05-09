"use client";

import { useState, useEffect } from "react";
import { getInitials } from "@/lib/utils";
import { rateTutor, getUserRatingForTutor, getDoc, doc, db, hasRequestedDemo } from "@/lib/firebase";
import { useAuth } from "@/components/AuthContext";
import LoginModal from "@/components/LoginModal";
import DemoRequestModal from "@/components/DemoRequestModal";
import Link from "next/link";

export default function TutorCard({ tutor, onRequestDemo }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isDemoModalOpen, setIsDemoModalOpen] = useState(false);
  const [demoRequested, setDemoRequested] = useState(false);
  const { user, userProfile } = useAuth();
  const [rating, setRating] = useState(tutor.rating || 5.0);
  const [isRating, setIsRating] = useState(false);
  const [hasRated, setHasRated] = useState(false);
  const [userStars, setUserStars] = useState(null);
  const [comment, setComment] = useState("");

  useEffect(() => {
    async function checkRating() {
      if (user?.uid) {
        const ratingId = `${tutor.id}_${user.uid}`;
        const docSnap = await getDoc(doc(db, "ratings", ratingId));
        if (docSnap.exists()) {
          const data = docSnap.data();
          setHasRated(true);
          setUserStars(data.stars);
          setComment(data.comment || "");
        }
      }
    }
    checkRating();
  }, [user, tutor.id]);

  // Check if user already requested a demo with this tutor
  useEffect(() => {
    async function checkDemo() {
      if (user?.uid && tutor.id) {
        const requested = await hasRequestedDemo(user.uid, tutor.id);
        setDemoRequested(requested);
      }
    }
    checkDemo();
  }, [user, tutor.id]);

  const handleRate = async (stars) => {
    if (!user) {
      alert("Please login to rate tutors!");
      return;
    }
    
    setHasRated(true);
    setUserStars(stars);
    setIsRating(false);
    try {
      const newAvg = await rateTutor(tutor.id, user.uid, stars, comment);
      if (newAvg) setRating(newAvg);
    } catch (e) {
      console.error("Rating failed", e);
    }
  };

  return (
    <div className="group relative bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl hover:shadow-primary/20 hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col h-full">
      {/* Top accent bar */}
      <div className="h-1 bg-gradient-to-r from-primary to-orange-500" />

      <div className="p-6 flex flex-col flex-1">
        <div className="flex-1">
          {/* Header: Avatar + Name */}
          <div className="flex items-start gap-4 mb-4 pr-12">
            <Link href={`/tutor/${tutor.id}`} aria-label={`View ${tutor.name}'s profile`} className="shrink-0 hover:opacity-90 transition-opacity">
              <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-primary-light to-primary-dark flex items-center justify-center shadow-lg shadow-primary/30">
                <span className="text-white font-bold text-lg">
                  {getInitials(tutor.name)}
                </span>
              </div>
            </Link>
            <div className="min-w-0">
              <h3 className="text-lg font-bold text-gray-900 flex flex-wrap items-center gap-2">
                <Link href={`/tutor/${tutor.id}`} className="hover:text-primary transition-colors">
                  {tutor.name}
                </Link>
                {tutor.isVerified && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-50 text-blue-600 border border-blue-100 shrink-0" title="Verified by Admin">
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                    <span className="text-[10px] font-bold uppercase tracking-tight">Verified</span>
                  </span>
                )}
              </h3>
              <div className="flex items-center gap-1.5 mt-1">
                <svg className="w-3.5 h-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span className="text-sm text-gray-500 truncate">{tutor.area}</span>
              </div>
              
              {/* Qualification Badge */}
              {tutor.qualification && (
                <div className="mt-1.5 flex items-center gap-1.5">
                  <span className="px-2 py-0.5 bg-primary/10 text-primary-dark text-[10px] font-bold uppercase rounded tracking-wider border border-primary/20">
                    {tutor.qualification}
                  </span>
                </div>
              )}
            </div>
            
            {/* Rating Badge (Top Right) */}
            <div className="absolute top-4 right-4 flex flex-col items-end gap-1">
              <button 
                onClick={() => !hasRated && setIsRating(!isRating)}
                disabled={hasRated}
                className={`flex items-center gap-0.5 px-2 py-1 rounded-lg shadow-sm border transition-all ${
                  hasRated ? "bg-green-50 border-green-100 text-green-600" : "bg-white/90 backdrop-blur-sm border-gray-100 hover:border-amber-300"
                }`}
              >
                <svg className={`w-3.5 h-3.5 ${hasRated ? "text-green-500" : "text-amber-400"}`} fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
                <span className="text-xs font-bold">{hasRated ? `You: ${userStars}` : rating}</span>
              </button>

              {/* Star Picker Dropdown */}
              {isRating && (
                <div className="absolute top-10 right-0 w-64 bg-white shadow-2xl border border-gray-100 rounded-2xl p-4 z-50 animate-in fade-in zoom-in duration-200">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">Rate your experience</p>
                  <div className="flex gap-2 mb-4">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        onClick={() => handleRate(star)}
                        className="group/star"
                      >
                        <svg className="w-8 h-8 text-amber-400 group-hover/star:scale-125 transition-transform" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                      </button>
                    ))}
                  </div>
                  <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Leave a short comment (optional)..."
                    className="w-full px-3 py-2 text-xs bg-gray-50 border-none rounded-xl focus:ring-1 focus:ring-amber-300 min-h-[60px] resize-none"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Bio Section */}
          {tutor.bio && (
            <div className="mb-5 min-h-[3rem]">
              <p className={`text-sm text-gray-600 leading-relaxed ${!isExpanded ? "line-clamp-2" : ""}`}>
                {tutor.bio}
              </p>
              {tutor.bio.length > 80 && (
                <button 
                  onClick={(e) => {
                    e.preventDefault();
                    setIsExpanded(!isExpanded);
                  }}
                  className="text-xs font-bold text-primary mt-1 hover:underline focus:outline-none"
                >
                  {isExpanded ? "Show Less" : "Read More"}
                </button>
              )}
            </div>
          )}

          {/* Subjects / Skills */}
          <div className="mb-4">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
              {tutor.category === "skill" ? "Skills" : "Subjects"}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {(tutor.category === "skill" ? tutor.skills : tutor.subjects)?.map((item) => (
                <span key={item} className={`px-2.5 py-1 text-xs font-medium rounded-full ${
                  tutor.category === "skill" ? "bg-purple-50 text-purple-700" : "bg-indigo-50 text-primary-dark"
                }`}>
                  {item}
                </span>
              ))}
            </div>
          </div>

          {/* Classes (Academic Only) */}
          {tutor.category !== "skill" && (
            <div className="mb-4">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Classes</p>
              <div className="flex flex-wrap gap-1.5">
                {tutor.classes?.map((cls) => (
                  <span key={cls} className="px-2.5 py-1 text-xs font-medium bg-orange-50 text-orange-700 rounded-full">
                    {cls.includes("Pre") ? cls : `Class ${cls}`}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Mode Badge */}
          {tutor.mode && (
            <div className="mb-4 flex items-center gap-1.5">
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${
                tutor.mode === "Online" ? "bg-blue-50 text-blue-600 border-blue-100" :
                tutor.mode === "Offline" ? "bg-green-50 text-green-600 border-green-100" :
                "bg-purple-50 text-purple-600 border-purple-100"
              }`}>
                {tutor.mode === "Both" ? "Available Online & Offline" : `${tutor.mode} Only`}
              </span>
            </div>
          )}

          {/* Experience */}
          {tutor.experience && (
            <div className="flex items-center gap-2 mb-6 text-sm text-gray-500">
              <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>{tutor.experience} experience</span>
            </div>
          )}
        </div>

        {/* Request a Demo Button */}
        <button
          onClick={(e) => {
            if (!user) {
              e.preventDefault();
              setIsLoginModalOpen(true);
            } else if (onRequestDemo) {
              onRequestDemo(tutor);
            } else {
              setIsDemoModalOpen(true);
            }
          }}
          disabled={demoRequested || userProfile?.role === "tutor"}
          className={`mt-auto flex items-center justify-center gap-2 w-full py-3 px-4 font-semibold rounded-xl shadow-sm transition-all duration-200 ${
            demoRequested
              ? "bg-green-50 text-green-700 border border-green-200 cursor-default"
              : userProfile?.role === "tutor"
              ? "bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed"
              : "bg-gradient-to-r from-primary to-primary-dark text-white hover:shadow-lg hover:shadow-primary/20 hover:-translate-y-0.5"
          }`}
        >
          {demoRequested ? (
            <>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Demo Requested
            </>
          ) : userProfile?.role === "tutor" ? (
            <>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              Student Only
            </>
          ) : (
            <>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              Request a Demo
            </>
          )}
        </button>
      </div>

      <LoginModal 
        isOpen={isLoginModalOpen} 
        onClose={() => setIsLoginModalOpen(false)} 
      />
      {!onRequestDemo && (
        <DemoRequestModal
          isOpen={isDemoModalOpen}
          onClose={() => {
            setIsDemoModalOpen(false);
            setDemoRequested(true);
          }}
          tutor={tutor}
        />
      )}
    </div>
  );
}
