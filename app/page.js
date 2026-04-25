import Link from "next/link";
import SearchBar from "@/components/SearchBar";
import AreaChip from "@/components/AreaChip";
import { POPULAR_AREAS, HOW_IT_WORKS } from "@/lib/constants";
import { SITE_URL, FAQ_DATA } from "@/lib/seo-constants";
import {
  JsonLd,
  localBusinessSchema,
  websiteSchema,
  faqSchema,
} from "@/components/JsonLd";

export const metadata = {
  title: "TutorJammu — Find Home Tutors Near You in Jammu",
  description:
    "Find the best home tutors in Jammu. Search by area — Gandhi Nagar, Trikuta Nagar, Janipur & more. Connect instantly via WhatsApp. 100% free for students & tutors.",
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    title: "TutorJammu — Find Home Tutors Near You in Jammu",
    description:
      "Hyperlocal platform connecting students with home tutors in Jammu. Search by area, pick a subject, and chat on WhatsApp — it's that simple.",
    url: SITE_URL,
  },
};

export default function HomePage() {
  return (
    <>
      {/* JSON-LD Structured Data */}
      <JsonLd data={localBusinessSchema()} />
      <JsonLd data={websiteSchema()} />
      <JsonLd data={faqSchema(FAQ_DATA)} />

      {/* ─── HERO ─────────────────────────────────────────── */}
      <section className="relative overflow-hidden min-h-[90vh] flex items-center bg-gray-900">
        {/* Background Image */}
        <div 
          className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat opacity-80"
          style={{ backgroundImage: "url('/hero_bg.png')" }}
        />
        
        {/* Overlay gradient for text readability */}
        <div className="absolute inset-0 z-0 bg-gradient-to-b from-gray-900/40 via-gray-900/10 to-gray-900/80" />

        {/* Floating Decorative Elements */}
        <div className="absolute top-20 left-[10%] w-32 h-32 rounded-full bg-blue-500/20 blur-2xl animate-float-slow z-0" />
        <div className="absolute bottom-32 right-[15%] w-48 h-48 rounded-full bg-orange-500/20 blur-3xl animate-float-reverse z-0" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 relative z-10 w-full">
          <div className="text-center max-w-4xl mx-auto">
            {/* Badge */}
            <div className="animate-fade-in-up inline-flex items-center gap-2 px-5 py-2 glass-panel text-white rounded-full text-sm font-semibold mb-8 border-white/20">
              <span className="w-2.5 h-2.5 rounded-full bg-green-400 animate-pulse-glow" />
              Trusted by 500+ parents across Jammu
            </div>

            {/* Heading */}
            <h1 className="animate-fade-in-up-delay-1 text-5xl sm:text-6xl lg:text-7xl font-extrabold text-white leading-tight tracking-tight drop-shadow-lg">
              Find Home Tutors in{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-300 to-cyan-300 drop-shadow-md">
                Jammu
              </span>{" "}
              Near You
            </h1>

            {/* Subtext */}
            <p className="animate-fade-in-up-delay-2 mt-8 text-xl sm:text-2xl text-gray-100 max-w-3xl mx-auto leading-relaxed font-light drop-shadow">
              Connect with experienced home tutors in your neighbourhood.
              Search by area, pick a subject, and chat on WhatsApp — it&apos;s that simple.
            </p>

            {/* Glass Search Panel */}
            <div className="animate-fade-in-up-delay-3 mt-12 max-w-3xl mx-auto">
              <div className="glass-panel rounded-3xl p-4 shadow-2xl border-white/30">
                <SearchBar />
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="animate-fade-in-up-delay-3 mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/tutors"
                className="px-10 py-4 bg-white text-blue-900 font-bold rounded-full shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-300 text-lg"
              >
                Browse All Tutors
              </Link>
              <Link
                href="/become-tutor"
                className="px-10 py-4 glass-button text-white font-bold rounded-full hover:bg-white/30 hover:scale-105 transition-all duration-300 text-lg"
              >
                Become a Tutor
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ─── POPULAR AREAS ────────────────────────────────── */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900">
              Popular Areas in Jammu
            </h2>
            <p className="mt-3 text-gray-500 text-lg">
              Find tutors near you — select your area to get started
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {POPULAR_AREAS.map((area) => (
              <AreaChip
                key={area.name}
                area={area.name}
                icon={area.icon}
                description={area.description}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ─── HOW IT WORKS ─────────────────────────────────── */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900">
              How It Works
            </h2>
            <p className="mt-3 text-gray-500 text-lg">
              Three simple steps to find your perfect tutor
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {HOW_IT_WORKS.map((item) => (
              <div
                key={item.step}
                className="relative bg-white rounded-2xl p-8 shadow-sm border border-gray-100 text-center hover:shadow-2xl hover:-translate-y-2 hover:border-blue-100 transition-all duration-300 group"
              >
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-blue-600 text-white text-sm font-bold flex items-center justify-center shadow-lg shadow-blue-200 group-hover:scale-110 group-hover:bg-blue-700 transition-transform">
                  {item.step}
                </div>
                <div className="text-4xl mb-4 mt-2 group-hover:scale-110 transition-transform duration-300">{item.icon}</div>
                <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                  {item.title}
                </h3>
                <p className="text-gray-500">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── STATS ────────────────────────────────────────── */}
      <section className="py-16 bg-gradient-to-r from-blue-600 to-blue-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center text-white">
            {[
              { number: "50+", label: "Registered Tutors" },
              { number: "15+", label: "Areas Covered" },
              { number: "12", label: "Subjects" },
              { number: "100%", label: "Free to Use" },
            ].map((stat) => (
              <div key={stat.label}>
                <div className="text-3xl sm:text-4xl font-extrabold">
                  {stat.number}
                </div>
                <div className="mt-1 text-blue-200 text-sm font-medium">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── FAQ ──────────────────────────────────────────── */}
      <section className="py-20 bg-white" id="faq">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900">
              Frequently Asked Questions
            </h2>
            <p className="mt-3 text-gray-500 text-lg">
              Everything you need to know about finding tutors in Jammu
            </p>
          </div>
          <div className="space-y-4">
            {FAQ_DATA.map((faq, index) => (
              <details
                key={index}
                className="group bg-gray-50 rounded-2xl border border-gray-100 overflow-hidden hover:border-blue-200 transition-colors"
              >
                <summary className="flex items-center justify-between gap-4 px-6 py-5 cursor-pointer text-left font-semibold text-gray-900 hover:text-blue-600 transition-colors select-none">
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
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA: POST REQUIREMENT ────────────────────────── */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="bg-gradient-to-br from-orange-50 to-amber-50 rounded-3xl p-10 sm:p-16 border border-orange-100">
            <div className="text-5xl mb-4">📢</div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-4">
              Looking for a Tutor?
            </h2>
            <p className="text-lg text-gray-600 mb-8 max-w-xl mx-auto">
              Post your requirement and let tutors reach out to you.
              It&apos;s free, fast, and easy.
            </p>
            <Link
              href="/post-requirement"
              className="inline-flex items-center gap-2 px-10 py-4 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-bold rounded-full shadow-lg shadow-orange-200 hover:shadow-2xl hover:shadow-orange-300 hover:-translate-y-1 hover:scale-105 transition-all duration-300 text-lg group"
            >
              Post Your Requirement
              <svg className="w-6 h-6 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
