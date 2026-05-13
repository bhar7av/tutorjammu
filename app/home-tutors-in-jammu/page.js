export const dynamic = "force-dynamic";

import Link from "next/link";
import TutorCard from "@/components/TutorCard";
import { getTutors } from "@/lib/firebase";
import { POPULAR_AREAS } from "@/lib/constants";
import { SITE_URL, AREA_SEO_DATA } from "@/lib/seo-constants";
import {
  JsonLd,
  breadcrumbSchema,
  localBusinessSchema,
} from "@/components/JsonLd";

export const metadata = {
  title: "Home Tutors in Jammu | Best Private Tutors Near You",
  description:
    "Find the best home tutors and private tutors in Jammu. Connect with experienced educators in Gandhi Nagar, Trikuta Nagar, Janipur, Bakshi Nagar & 15+ areas. Free to use, contact via WhatsApp.",
  keywords:
    "home tutors in jammu, tuition centres in jammu, private tutor jammu, math tutor jammu, physics tutor jammu, gandhi nagar tuition, best home tutor jammu, tuition near me jammu",
  alternates: {
    canonical: `${SITE_URL}/home-tutors-in-jammu`,
  },
  openGraph: {
    title: "Home Tutors in Jammu | Best Private Tutors Near You",
    description:
      "Find the best home tutors in Jammu. Connect with experienced educators across 15+ areas. Free to use.",
    url: `${SITE_URL}/home-tutors-in-jammu`,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Home Tutors in Jammu | Best Private Tutors Near You",
    description:
      "Find the best home tutors in Jammu. Connect with experienced educators across 15+ areas.",
  },
};

export default async function HomeTutorsJammuPage() {
  // Fetch real database listings for SEO
  let tutors = [];
  try {
    tutors = await getTutors({});
  } catch (error) {
    console.error("Failed to fetch tutors for SEO page:", error);
  }

  const allAreas = Object.entries(AREA_SEO_DATA).filter(([name, data]) => data.city === "Jammu");

  return (
    <div className="min-h-screen bg-gray-50">
      {/* JSON-LD Structured Data */}
      <JsonLd data={localBusinessSchema()} />
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", url: SITE_URL },
          {
            name: "Home Tutors in Jammu",
            url: `${SITE_URL}/home-tutors-in-jammu`,
          },
        ])}
      />

      {/* SEO Hero Section */}
      <section className="bg-gradient-to-r from-primary to-indigo-950 text-white py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold mb-6 drop-shadow-md">
            Home Tutors in Jammu
          </h1>
          <p className="text-lg sm:text-xl text-indigo-100 max-w-3xl mx-auto leading-relaxed">
            Looking for quality education at your doorstep? Find highly
            qualified and experienced home tutors in Jammu. Whether you need a
            private tutor for Mathematics, Physics, Chemistry, or lower classes,
            Tutor Nest JK connects you with the best educators in your exact
            locality.
          </p>
        </div>
      </section>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Left Column: Tutors List */}
          <div className="lg:col-span-2">
            <h2 className="text-3xl font-bold text-gray-900 mb-8 border-b pb-4">
              Available Private Tutors in Jammu
            </h2>

            {tutors.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {tutors.map((tutor) => (
                  <TutorCard key={tutor.id} tutor={tutor} />
                ))}
              </div>
            ) : (
              <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 text-center">
                <p className="text-gray-500 text-lg">
                  No tutors found at the moment. Check back soon as new
                  educators join our platform every day!
                </p>
              </div>
            )}

            <div className="mt-10 text-center">
              <Link
                href="/tutors"
                className="inline-flex items-center justify-center px-8 py-4 text-base font-bold text-white bg-primary rounded-full hover:bg-primary-dark transition-colors shadow-md"
              >
                View All Tutors
              </Link>
            </div>
          </div>

          {/* Right Column: SEO Content & Locations */}
          <div className="space-y-10">
            {/* All Areas with SEO Links */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
              <h3 className="text-xl font-bold text-gray-900 mb-6">
                Find Tutors by Area in Jammu
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                We have verified home tutors available across major localities
                in Jammu city:
              </p>
              <ul className="space-y-3">
                {allAreas.map(([name, data]) => (
                  <li
                    key={name}
                    className="flex items-center gap-2 text-gray-700"
                  >
                    <span className="text-primary">📍</span>
                    <Link
                      href={`/home-tutors-in-jammu/${data.slug}`}
                      className="hover:text-primary hover:underline font-medium"
                    >
                      Home Tutors in {name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Why Choose Us */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
              <h3 className="text-xl font-bold text-gray-900 mb-4">
                Why Choose Tutor Nest JK?
              </h3>
              <div className="space-y-4 text-gray-600 text-sm leading-relaxed">
                <p>
                  Finding the right tuition centre or private tutor in Jammu can
                  be difficult. Tutor Nest JK simplifies this by bringing verified
                  educators directly to your screen.
                </p>
                <p>
                  <strong>Direct Contact:</strong> We don&apos;t hide contact
                  details. You can WhatsApp our tutors directly.
                </p>
                <p>
                  <strong>Local Reach:</strong> From Channi Himmat to Bantalab,
                  our network covers the entirety of Jammu.
                </p>
                <p>
                  <strong>100% Free:</strong> No charges for students or
                  parents. No hidden fees for tutors either.
                </p>
              </div>
              <div className="mt-6">
                <Link
                  href="/post-requirement"
                  className="block w-full text-center px-4 py-3 bg-orange-100 text-orange-700 font-bold rounded-xl hover:bg-orange-200 transition-colors"
                >
                  Post a Tuition Requirement
                </Link>
              </div>
            </div>

            {/* Subjects Covered */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
              <h3 className="text-xl font-bold text-gray-900 mb-4">
                Subjects We Cover
              </h3>
              <div className="flex flex-wrap gap-2">
                {[
                  "Mathematics",
                  "Physics",
                  "Chemistry",
                  "Biology",
                  "English",
                  "Hindi",
                  "Science",
                  "Social Science",
                  "Computer Science",
                  "Accountancy",
                  "Economics",
                  "Business Studies",
                ].map((subject) => (
                  <Link
                    key={subject}
                    href={`/tutors?subject=${encodeURIComponent(subject)}`}
                    className="px-3 py-1.5 bg-indigo-50 text-primary-dark text-sm rounded-full hover:bg-indigo-100 transition-colors font-medium"
                  >
                    {subject}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
