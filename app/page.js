import Link from "next/link";
import SearchBar from "@/components/SearchBar";
import AreaChip from "@/components/AreaChip";
import { POPULAR_AREAS, HOW_IT_WORKS, AREAS, SUBJECTS, SKILLS } from "@/lib/constants";
import { SITE_URL, FAQ_DATA } from "@/lib/seo-constants";
import {
  JsonLd,
  localBusinessSchema,
  websiteSchema,
  faqSchema,
} from "@/components/JsonLd";
import { FadeInUp, StaggerChildren, StaggerItem } from "@/components/AnimatedSection";
import Image from "next/image";
import { SITE_NAME, SITE_TAGLINE, SITE_DESCRIPTION } from "@/lib/seo-constants";
import CompleteProfileBanner from "@/components/CompleteProfileBanner";

export const metadata = {
  title: `${SITE_NAME} - ${SITE_TAGLINE}`,
  description: SITE_DESCRIPTION,
  alternates: {
    canonical: SITE_URL,
  },
};

// Enforce static generation and edge caching for ~10ms response times
export const dynamic = "force-static";
export const revalidate = 3600;


export default function HomePage() {
  return (
    <>
      {/* JSON-LD Structured Data */}
      <JsonLd data={localBusinessSchema()} />
      <JsonLd data={websiteSchema()} />
      <JsonLd data={faqSchema(FAQ_DATA)} />

      {/* ─── COMPLETE PROFILE BANNER ──────────────────────── */}
      <CompleteProfileBanner />

      {/* ─── HERO ─────────────────────────────────────────── */}
      <section className="relative min-h-[85vh] flex items-center hero-gradient pt-8 md:pt-12">
        
        {/* Background container to clip decorative elements but allow dropdowns to overflow */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {/* Floating Books Background Assets */}
          <div className="absolute top-[15%] left-[-2%] w-64 h-64 md:w-80 md:h-80 opacity-90 animate-float-slow z-0 hidden lg:block pointer-events-none mix-blend-multiply">
            <Image src="/book-stack.png" alt="Books" fill sizes="(max-width: 768px) 256px, 320px" className="object-contain" priority />
          </div>
          <div className="absolute bottom-[20%] right-[-2%] w-64 h-64 md:w-80 md:h-80 opacity-90 animate-float-reverse z-0 hidden lg:block pointer-events-none mix-blend-multiply">
            <Image src="/open-book.png" alt="Open Book" fill sizes="(max-width: 768px) 256px, 320px" className="object-contain" priority />
          </div>

          {/* Decorative Blur Circles */}
          <div className="absolute top-20 right-[20%] w-64 h-64 rounded-full bg-blue-400/20 blur-3xl animate-pulse-glow z-0" />
          <div className="absolute bottom-20 left-[20%] w-72 h-72 rounded-full bg-purple-400/20 blur-3xl animate-float z-0" />

          {/* Large Background Logo Watermark */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] opacity-[0.15] pointer-events-none z-0 hidden md:block">
            <Image src="/logo.png" alt="Tutor Nest JK Background Watermark Logo" fill sizes="600px" className="object-contain" priority />
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20 relative z-10 w-full">
          <div className="text-center max-w-4xl mx-auto">
            
            <FadeInUp>
              <div className="inline-flex items-center gap-2 px-5 py-2 bg-white/60 backdrop-blur-md text-primary-dark rounded-full text-sm font-semibold mb-4 border border-white/50 shadow-sm">
                <span className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse-glow" />
                Trusted by 500+ parents across J&K
              </div>
            </FadeInUp>

            <FadeInUp delay={0.1}>
              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold text-gray-900 leading-tight tracking-tight drop-shadow-sm">
                Find <span className="text-primary">Tutors, Students & Skill Experts</span> Near You
              </h1>
            </FadeInUp>

            <FadeInUp delay={0.2}>
              <p className="mt-8 text-xl sm:text-2xl text-gray-600 max-w-3xl mx-auto leading-relaxed font-light">
                Personalized Home Tuition & Skill Learning for all age groups. From Class 1st to 12th to Hobbies like Baking, Yoga & more. Search by area and connect instantly.
              </p>
            </FadeInUp>

            <FadeInUp delay={0.3}>
              <div className="mt-12 max-w-3xl mx-auto">
                <div className="bg-white/70 backdrop-blur-xl rounded-3xl p-4 shadow-[0_8px_30px_rgb(0,0,0,0.06)] border border-white">
                  <SearchBar />
                </div>
              </div>
            </FadeInUp>

            <FadeInUp delay={0.4}>
              <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link
                  href="/tutors"
                  className="px-10 py-4 bg-primary text-white font-bold rounded-full shadow-lg shadow-primary/30 hover:shadow-xl hover:shadow-primary/40 hover:-translate-y-1 transition-all duration-300 text-lg flex items-center gap-2"
                >
                  Get Started
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" /></svg>
                </Link>
                <Link
                  href="/become-tutor"
                  className="px-10 py-4 bg-white text-gray-800 border border-gray-200 font-bold rounded-full hover:bg-gray-50 hover:shadow-md hover:-translate-y-1 transition-all duration-300 text-lg flex items-center gap-2"
                >
                  <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
                  Become a Tutor
                </Link>
              </div>
            </FadeInUp>

          </div>
        </div>
      </section>

      {/* ─── POPULAR AREAS ────────────────────────────────── */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeInUp>
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-5xl font-extrabold text-gray-900 tracking-tight">
                Popular Areas
              </h2>
              <p className="mt-4 text-gray-500 text-lg max-w-2xl mx-auto">
                Find tutors near you — select your area to get started
              </p>
            </div>
          </FadeInUp>
          <StaggerChildren className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            {POPULAR_AREAS.map((area) => (
              <StaggerItem key={area.name}>
                <AreaChip
                  area={area.name}
                  icon={area.icon}
                  description={area.description}
                />
              </StaggerItem>
            ))}
          </StaggerChildren>
        </div>
      </section>

      {/* ─── LEARN NEW SKILLS ─────────────────────────────── */}
      <section className="py-24 bg-gray-50 overflow-hidden relative">
        {/* Decorative background elements */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-purple-100/50 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-100/50 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex flex-col md:flex-row items-end justify-between mb-16 gap-6">
            <FadeInUp className="max-w-2xl text-center md:text-left">
              <h2 className="text-3xl sm:text-5xl font-extrabold text-gray-900 tracking-tight">
                Learn New <span className="text-purple-600">Skills</span>
              </h2>
              <p className="mt-4 text-gray-500 text-lg">
                Beyond academics — find experts for baking, knitting, numerology, and more. 
                Learn online or offline from the best in J&K.
              </p>
            </FadeInUp>
            <FadeInUp delay={0.2}>
              <Link href="/tutors?category=skill" className="group flex items-center gap-2 text-purple-600 font-bold hover:text-purple-700 transition-colors">
                View All Skills
                <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </Link>
            </FadeInUp>
          </div>

          <StaggerChildren className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { name: "Baking", icon: "🍰", color: "bg-orange-50 text-orange-600" },
              { name: "Knitting", icon: "🧶", color: "bg-blue-50 text-blue-600" },
              { name: "Numerology", icon: "🔮", color: "bg-purple-50 text-purple-600" },
              { name: "Cooking", icon: "👨‍🍳", color: "bg-red-50 text-red-600" },
              { name: "Photography", icon: "📷", color: "bg-indigo-50 text-indigo-600" },
              { name: "Yoga", icon: "🧘", color: "bg-green-50 text-green-600" },
              { name: "Guitar", icon: "🎸", color: "bg-yellow-50 text-yellow-600" },
              { name: "Digital Marketing", icon: "📱", color: "bg-pink-50 text-pink-600" },
            ].map((skill) => (
              <StaggerItem key={skill.name}>
                <Link 
                  href={`/tutors?category=skill&subject=${skill.name}`}
                  className="group bg-white rounded-[2rem] p-8 border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-2 transition-all duration-300 block text-center"
                >
                  <div className={`w-20 h-20 ${skill.color} rounded-2xl flex items-center justify-center text-4xl mb-6 mx-auto group-hover:scale-110 transition-transform duration-300 shadow-inner`}>
                    {skill.icon}
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 group-hover:text-purple-600 transition-colors">
                    {skill.name}
                  </h3>
                  <p className="mt-2 text-sm text-gray-400 font-medium">Find Experts</p>
                </Link>
              </StaggerItem>
            ))}
          </StaggerChildren>
        </div>
      </section>

      {/* ─── HOW IT WORKS ─────────────────────────────────── */}
      <section className="py-24 bg-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeInUp>
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-5xl font-extrabold text-gray-900 tracking-tight">
                How It Works
              </h2>
              <p className="mt-4 text-gray-500 text-lg max-w-2xl mx-auto">
                Three simple steps to find your perfect tutor
              </p>
            </div>
          </FadeInUp>
          <StaggerChildren className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {HOW_IT_WORKS.map((item) => (
              <StaggerItem key={item.step}>
                <div
                  className="relative bg-white rounded-3xl p-10 shadow-sm border border-gray-100 text-center hover:shadow-[0_8px_30px_rgb(91,69,243,0.12)] hover:-translate-y-2 hover:border-primary-light transition-all duration-300 group h-full"
                >
                  <div className="absolute -top-5 left-1/2 -translate-x-1/2 w-10 h-10 rounded-full bg-primary text-white text-base font-bold flex items-center justify-center shadow-lg shadow-primary/30 group-hover:scale-110 group-hover:bg-primary-dark transition-transform">
                    {item.step}
                  </div>
                  <div className="text-5xl mb-6 mt-4 group-hover:scale-110 transition-transform duration-300">{item.icon}</div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-3 group-hover:text-primary transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-gray-500 leading-relaxed">{item.description}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerChildren>
        </div>
      </section>

      {/* ─── STATS ────────────────────────────────────────── */}
      <section className="py-20 relative overflow-hidden">
        {/* Background Decorative Element */}
        <div className="absolute inset-0 bg-gradient-to-r from-primary via-indigo-900 to-primary-dark"></div>
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>
        <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <StaggerChildren className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12 text-center">
            {[
              { 
                number: "500+", 
                label: "Happy Families",
                icon: (
                  <svg className="w-6 h-6 mb-3 mx-auto text-primary-light" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                )
              },
              { 
                number: `${AREAS.length}+`, 
                label: "Areas Covered",
                icon: (
                  <svg className="w-6 h-6 mb-3 mx-auto text-primary-light" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                )
              },
              { 
                number: "12+", 
                label: "Subjects",
                icon: (
                  <svg className="w-6 h-6 mb-3 mx-auto text-primary-light" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                  </svg>
                )
              },
              { 
                number: "100%", 
                label: "Free To Use",
                icon: (
                  <svg className="w-6 h-6 mb-3 mx-auto text-primary-light" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                )
              },
            ].map((stat) => (
              <StaggerItem key={stat.label}>
                <div className="group">
                  {stat.icon}
                  <div className="text-4xl sm:text-5xl font-black tracking-tight text-white mb-2 drop-shadow-sm group-hover:scale-110 transition-transform duration-300">
                    {stat.number}
                  </div>
                  <div className="text-indigo-200 text-xs sm:text-sm font-bold uppercase tracking-[0.2em]">
                    {stat.label}
                  </div>
                </div>
              </StaggerItem>
            ))}
          </StaggerChildren>
        </div>
      </section>

      {/* ─── FAQ ──────────────────────────────────────────── */}
      <section className="py-24 bg-white relative overflow-hidden" id="faq">
        {/* Subtle Background Logo */}
        <div className="absolute -bottom-20 -right-20 w-[400px] h-[400px] opacity-[0.10] pointer-events-none z-0">
          <Image src="/logo.png" alt="Tutor Nest JK Subtle Background Logo" fill sizes="400px" className="object-contain" />
        </div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <FadeInUp>
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-5xl font-extrabold text-gray-900 tracking-tight">
                Frequently Asked Questions
              </h2>
              <p className="mt-4 text-gray-500 text-lg max-w-2xl mx-auto">
                Everything you need to know about finding tutors in J&K
              </p>
            </div>
          </FadeInUp>
          <StaggerChildren className="space-y-4">
            {FAQ_DATA.map((faq, index) => (
              <StaggerItem key={index}>
                <details className="group bg-gray-50 rounded-2xl border border-gray-100 overflow-hidden hover:border-primary-light transition-colors">
                  <summary className="flex items-center justify-between gap-4 px-6 py-5 cursor-pointer text-left font-semibold text-gray-900 hover:text-primary transition-colors select-none">
                    <span>{faq.question}</span>
                    <svg
                      className="w-5 h-5 shrink-0 text-gray-400 group-open:rotate-180 transition-transform duration-200"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </summary>
                  <div className="px-6 pb-5 text-gray-600 leading-relaxed border-t border-gray-100 pt-4">
                    {faq.answer}
                  </div>
                </details>
              </StaggerItem>
            ))}
          </StaggerChildren>
        </div>
      </section>

      {/* ─── CTA: POST REQUIREMENT ────────────────────────── */}
      <section className="py-24 bg-surface">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <FadeInUp>
            <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-[2.5rem] p-10 sm:p-20 border border-indigo-100 shadow-[0_8px_30px_rgb(91,69,243,0.06)] relative overflow-hidden">
              <div className="absolute -top-24 -right-24 w-64 h-64 bg-primary/10 rounded-full blur-3xl"></div>
              <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-secondary/10 rounded-full blur-3xl"></div>

              <div className="relative z-10">
                <div className="text-6xl mb-6">📢</div>
                <h2 className="text-4xl sm:text-5xl font-extrabold text-gray-900 mb-6 tracking-tight">
                  Looking for a Tutor?
                </h2>
                <p className="text-xl text-gray-600 mb-10 max-w-xl mx-auto leading-relaxed">
                  Post your requirement and our team will find the perfect tutor for you.
                  It&apos;s free, fast, and completely hassle-free.
                </p>
                <Link
                  href="/post-requirement"
                  className="inline-flex items-center gap-3 px-10 py-5 bg-primary text-white font-bold rounded-full shadow-lg shadow-primary/30 hover:shadow-2xl hover:shadow-primary/40 hover:-translate-y-1 hover:scale-105 transition-all duration-300 text-lg group"
                >
                  Post Your Requirement
                  <svg className="w-6 h-6 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </Link>
              </div>
            </div>
          </FadeInUp>
        </div>
      </section>
    </>
  );
}
