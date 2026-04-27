"use client";

import Link from "next/link";
import Image from "next/image";
import { AREA_SEO_DATA } from "@/lib/seo-constants";

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300">
      {/* Main Footer */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-1">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="relative w-9 h-9 overflow-hidden rounded-xl">
                <Image src="/logo.png" alt="Tutor Nest Logo" fill sizes="36px" className="object-contain" />
              </div>
              <span className="text-lg font-bold text-white">
                Tutor<span className="text-primary-light">Nest</span>
              </span>
            </Link>
            <p className="text-sm text-gray-400 leading-relaxed">
              Connecting students with the best home tutors in Jammu. Find
              verified tutors in your area, instantly.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">
              Quick Links
            </h4>
            <ul className="space-y-3">
              {[
                { href: "/tutors", label: "Find Tutors" },
                { href: "/become-tutor", label: "Become a Tutor" },
                { href: "/post-requirement", label: "Post Requirement" },
                { href: "/home-tutors-in-jammu", label: "Home Tutors in Jammu" },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-gray-400 hover:text-primary-light transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Popular Areas */}
          <div>
            <h4 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">
              Popular Areas
            </h4>
            <ul className="space-y-3">
              {[
                "Gandhi Nagar",
                "Trikuta Nagar",
                "Janipur",
                "Bakshi Nagar",
                "Talab Tillo",
              ].map((area) => (
                <li key={area}>
                  <Link
                    href={`/home-tutors-in-jammu/${AREA_SEO_DATA[area]?.slug || encodeURIComponent(area)}`}
                    className="text-sm text-gray-400 hover:text-primary-light transition-colors"
                  >
                    {area}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">
              Contact Us
            </h4>
            <ul className="space-y-3 text-sm text-gray-400">
              <li className="flex items-center gap-2">
                <svg className="w-4 h-4 text-primary-light shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                Jammu, J&K, India
              </li>
              <li className="flex items-center gap-2">
                <svg className="w-4 h-4 text-green-400 shrink-0" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
                </svg>
                <a href="https://wa.me/918493988985" className="hover:text-green-400 transition-colors" target="_blank" rel="noopener noreferrer">
                  WhatsApp Us
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-xs text-gray-500 flex items-center gap-4">
            <span>© {new Date().getFullYear()} Tutor Nest. Made for J&K by Team TutorNest.</span>
            <Link href="/terms-and-conditions" className="hover:text-gray-300 transition-colors">
              Terms & Conditions
            </Link>
          </p>
          <button
            onClick={() => window.dispatchEvent(new CustomEvent('pwa-trigger-install'))}
            className="flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 text-white text-xs font-bold rounded-lg transition-all border border-gray-700"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Install App
          </button>
          <p className="text-xs text-gray-600">
            Connecting students & tutors across Jammu
          </p>
        </div>
      </div>
    </footer>
  );
}
