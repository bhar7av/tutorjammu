"use client";

import Link from "next/link";
import Image from "next/image";
import { FadeInUp, StaggerChildren, StaggerItem } from "@/components/AnimatedSection";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function RegionSelectionPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
    const region = localStorage.getItem("tutorjammu_region");
    if (region === "jammu") {
      router.replace("/jammu");
    } else if (region === "kashmir") {
      router.replace("/kashmir");
    }
  }, [router]);

  if (!mounted) return null; // Avoid hydration mismatch

  const handleSelect = (region) => {
    localStorage.setItem("tutorjammu_region", region);
    
    // Check if there's a returnUrl to redirect back to
    const searchParams = new URLSearchParams(window.location.search);
    const returnUrl = searchParams.get("returnUrl");
    
    if (returnUrl) {
      router.push(returnUrl);
    } else {
      router.push(`/${region}`);
    }
  };

  return (
    <div className="min-h-screen hero-gradient flex items-center justify-center relative overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="absolute top-[10%] left-[10%] w-64 h-64 bg-blue-400/20 blur-3xl animate-pulse-glow z-0 rounded-full" />
      <div className="absolute bottom-[10%] right-[10%] w-72 h-72 bg-purple-400/20 blur-3xl animate-float z-0 rounded-full" />

      <div className="relative z-10 max-w-4xl w-full px-4 sm:px-6 lg:px-8 text-center">
        <FadeInUp>
          <div className="relative w-24 h-24 sm:w-32 sm:h-32 mx-auto mb-8 rounded-3xl overflow-hidden shadow-2xl border-4 border-white">
            <Image src="/logo.png" alt="Tutor Nest JK Logo" fill sizes="128px" className="object-contain" priority />
          </div>
          <h1 className="text-4xl sm:text-6xl font-extrabold text-gray-900 tracking-tight mb-4 drop-shadow-sm">
            Welcome to <span className="text-primary">Tutor Nest JK</span>
          </h1>
          <p className="text-lg sm:text-xl text-gray-600 mb-12 max-w-2xl mx-auto">
            Please select your region to find the best home tutors near you.
          </p>
        </FadeInUp>

        <StaggerChildren className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-10 max-w-2xl mx-auto">
          <StaggerItem>
            <button
              onClick={() => handleSelect("jammu")}
              className="w-full group relative bg-white/80 backdrop-blur-xl p-8 sm:p-12 rounded-[2.5rem] shadow-lg border border-white/50 hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 overflow-hidden text-center"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-orange-50 to-orange-100/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="relative z-10">
                <div className="text-5xl sm:text-7xl mb-6 group-hover:scale-110 transition-transform duration-300 drop-shadow-sm">
                  🌄
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 group-hover:text-orange-600 transition-colors">
                  Jammu Region
                </h2>
                <p className="mt-3 text-gray-500 font-medium group-hover:text-gray-700 transition-colors">
                  Find tutors in Jammu, Samba, Kathua & more.
                </p>
              </div>
            </button>
          </StaggerItem>
          
          <StaggerItem>
            <button
              onClick={() => handleSelect("kashmir")}
              className="w-full group relative bg-white/80 backdrop-blur-xl p-8 sm:p-12 rounded-[2.5rem] shadow-lg border border-white/50 hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 overflow-hidden text-center"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-green-50 to-green-100/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="relative z-10">
                <div className="text-5xl sm:text-7xl mb-6 group-hover:scale-110 transition-transform duration-300 drop-shadow-sm">
                  🏔️
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 group-hover:text-green-600 transition-colors">
                  Kashmir Region
                </h2>
                <p className="mt-3 text-gray-500 font-medium group-hover:text-gray-700 transition-colors">
                  Find tutors in Srinagar, Anantnag, Baramulla & more.
                </p>
              </div>
            </button>
          </StaggerItem>
        </StaggerChildren>
      </div>
    </div>
  );
}
