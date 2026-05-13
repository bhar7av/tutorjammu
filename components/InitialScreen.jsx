"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useAuth } from "./AuthContext";

export default function InitialScreen() {
  const [stage, setStage] = useState("loading"); // loading, role-selection, student-options, hidden
  const [isVisible, setIsVisible] = useState(false);
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted || authLoading) return;

    // Check if user has already seen this or is logged in
    const hasSeen = localStorage.getItem("hasSeenInitialScreen");
    if (user || hasSeen) {
      if (stage !== "hidden") {
        setTimeout(() => setStage("hidden"), 0);
      }
    } else {
      setTimeout(() => setIsVisible(true), 0);
      // Wait for loading animation
      const timer = setTimeout(() => {
        setStage("role-selection");
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [user, authLoading, stage]);

  const handleSkip = () => {
    localStorage.setItem("hasSeenInitialScreen", "true");
    setStage("hidden");
  };

  const handleRoleSelection = (role) => {
    if (role === "tutor") {
      localStorage.setItem("hasSeenInitialScreen", "true");
      router.push("/become-tutor");
      setStage("hidden");
    } else if (role === "student") {
      setStage("student-options");
    }
  };

  const handleStudentOption = (path) => {
    localStorage.setItem("hasSeenInitialScreen", "true");
    router.push(path);
    setStage("hidden");
  };

  if (!mounted || stage === "hidden") return null;

  return (
    <div className="fixed inset-0 z-[200] bg-white overflow-hidden flex items-center justify-center">
      {/* ─── BACKGROUND ANIMATIONS ────────────────────────── */}
      <div className="absolute inset-0 z-0">
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            rotate: [0, 90, 0],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
          className="absolute -top-1/4 -right-1/4 w-full h-full bg-primary/10 rounded-full blur-[120px]"
        />
        <motion.div
          animate={{
            scale: [1.2, 1, 1.2],
            rotate: [90, 0, 90],
            opacity: [0.2, 0.4, 0.2],
          }}
          transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
          className="absolute -bottom-1/4 -left-1/4 w-full h-full bg-secondary/10 rounded-full blur-[120px]"
        />
      </div>

      <AnimatePresence mode="wait">
        {/* ─── STAGE: LOADING ─────────────────────────────── */}
        {stage === "loading" && (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="relative z-10 flex flex-col items-center"
          >
            <motion.div
              animate={{
                scale: [0.9, 1.1, 0.9],
                rotate: [0, 5, -5, 0],
              }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              className="relative w-32 h-32 md:w-48 md:h-48 mb-8"
            >
              <Image
                src="/logo.png"
                alt="Tutor Nest JK Logo"
                fill
                sizes="(max-width: 768px) 128px, 192px"
                className="object-contain"
                priority
              />
              <motion.div
                animate={{
                  boxShadow: [
                    "0 0 0px 0px rgba(91, 69, 243, 0)",
                    "0 0 40px 10px rgba(91, 69, 243, 0.3)",
                    "0 0 0px 0px rgba(91, 69, 243, 0)",
                  ],
                }}
                transition={{ duration: 2, repeat: Infinity }}
                className="absolute inset-0 rounded-full"
              />
            </motion.div>
            <motion.h2
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="text-2xl md:text-3xl font-extrabold text-primary-dark tracking-tighter"
            >
              Tutor Nest JK
            </motion.h2>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1 }}
              className="mt-2 text-gray-400 font-medium tracking-widest uppercase text-xs"
            >
              Excellence in Every Lesson
            </motion.p>
          </motion.div>
        )}

        {/* ─── STAGE: ROLE SELECTION ──────────────────────── */}
        {stage === "role-selection" && (
          <motion.div
            key="role-selection"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            className="relative z-10 w-full max-w-xl px-6"
          >
            <div className="text-center mb-12">
              <motion.h1
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-4xl md:text-5xl font-black text-gray-900 mb-4 tracking-tight"
              >
                Welcome to <span className="text-primary">Tutor Nest JK</span>
              </motion.h1>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="text-lg text-gray-500"
              >
                To provide you the best experience, tell us who you are.
              </motion.p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <motion.button
                whileHover={{ scale: 1.03, y: -5 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleRoleSelection("student")}
                className="group relative p-8 bg-white border-2 border-gray-100 rounded-[2rem] text-left hover:border-primary hover:shadow-2xl hover:shadow-primary/10 transition-all duration-300 overflow-hidden"
              >
                <div className="absolute -right-4 -top-4 w-24 h-24 bg-primary/5 rounded-full group-hover:scale-150 transition-transform duration-500" />
                <div className="text-4xl mb-4">🎓</div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Parent / Student</h3>
                <p className="text-sm text-gray-500">I am looking for a qualified tutor for myself or my child.</p>
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.03, y: -5 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleRoleSelection("tutor")}
                className="group relative p-8 bg-white border-2 border-gray-100 rounded-[2rem] text-left hover:border-secondary hover:shadow-2xl hover:shadow-secondary/10 transition-all duration-300 overflow-hidden"
              >
                <div className="absolute -right-4 -top-4 w-24 h-24 bg-secondary/5 rounded-full group-hover:scale-150 transition-transform duration-500" />
                <div className="text-4xl mb-4">👨‍🏫</div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Teacher / Tutor</h3>
                <p className="text-sm text-gray-500">I want to share my knowledge and earn by teaching students.</p>
              </motion.button>
            </div>

            <div className="mt-12 text-center">
              <button
                onClick={handleSkip}
                className="text-gray-400 hover:text-primary font-bold text-sm transition-colors flex items-center justify-center gap-2 mx-auto group"
              >
                Skip for now
                <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </button>
            </div>
          </motion.div>
        )}

        {/* ─── STAGE: STUDENT OPTIONS ─────────────────────── */}
        {stage === "student-options" && (
          <motion.div
            key="student-options"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            className="relative z-10 w-full max-w-xl px-6"
          >
            <div className="text-center mb-12">
              <button 
                onClick={() => setStage("role-selection")}
                className="mb-6 inline-flex items-center gap-2 text-primary font-bold hover:underline"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                Go Back
              </button>
              <h1 className="text-4xl md:text-5xl font-black text-gray-900 mb-4 tracking-tight">
                How can we help?
              </h1>
              <p className="text-lg text-gray-500">
                Choose an option to get started quickly.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <motion.button
                whileHover={{ scale: 1.03, y: -5 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleStudentOption("/tutors")}
                className="group relative p-8 bg-primary text-white rounded-[2rem] text-left shadow-xl shadow-primary/20 hover:shadow-2xl hover:shadow-primary/30 transition-all duration-300 overflow-hidden"
              >
                <div className="absolute -right-4 -top-4 w-24 h-24 bg-white/10 rounded-full group-hover:scale-150 transition-transform duration-500" />
                <div className="text-4xl mb-4">🔍</div>
                <h3 className="text-xl font-bold mb-2">Find Tutors</h3>
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.03, y: -5 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleStudentOption("/post-requirement")}
                className="group relative p-8 bg-white border-2 border-gray-100 rounded-[2rem] text-left hover:border-primary transition-all duration-300 overflow-hidden"
              >
                <div className="absolute -right-4 -top-4 w-24 h-24 bg-primary/5 rounded-full group-hover:scale-150 transition-transform duration-500" />
                <div className="text-4xl mb-4">📝</div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Post Requirement</h3>
                <p className="text-sm text-gray-500">Post your tuition needs and let tutors contact you.</p>
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
