export const dynamic = "force-dynamic";

import Link from "next/link";
import TutorCard from "@/components/TutorCard";
import { getTutors } from "@/lib/firebase";
import {
  SITE_URL,
  AREA_SEO_DATA,
  areaNameFromSlug,
} from "@/lib/seo-constants";
import {
  JsonLd,
  breadcrumbSchema,
  areaTutoringSchema,
} from "@/components/JsonLd";

// Pre-render all area pages at build time
export function generateStaticParams() {
  return Object.values(AREA_SEO_DATA).map((area) => ({
    area: area.slug,
  }));
}

// Dynamic metadata per area
export async function generateMetadata(props) {
  const params = await props.params;
  const slug = params.area;
  const areaName = areaNameFromSlug(slug);

  if (!areaName) {
    return {
      title: "Area Not Found",
      description: "The area page you're looking for doesn't exist.",
    };
  }

  const areaData = AREA_SEO_DATA[areaName];

  return {
    title: `Home Tutors in ${areaName}, Jammu — Best Private Tutors`,
    description: `Find experienced home tutors in ${areaName}, Jammu. ${areaData.description.slice(0, 120)}... Connect on WhatsApp instantly. 100% free.`,
    keywords: [
      `home tutor ${areaName}`,
      `tuition ${areaName} Jammu`,
      `private tutor ${areaName}`,
      `${areaName} tutor`,
      `best tutor in ${areaName}`,
      ...areaData.popularSubjects.map(
        (s) => `${s} tutor ${areaName} Jammu`
      ),
    ],
    alternates: {
      canonical: `${SITE_URL}/home-tutors-in-jammu/${slug}`,
    },
    openGraph: {
      title: `Home Tutors in ${areaName}, Jammu — Best Private Tutors`,
      description: `Find experienced home tutors in ${areaName}, Jammu. Connect on WhatsApp instantly. 100% free.`,
      url: `${SITE_URL}/home-tutors-in-jammu/${slug}`,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `Home Tutors in ${areaName}, Jammu`,
      description: `Find experienced home tutors in ${areaName}, Jammu. Connect on WhatsApp instantly.`,
    },
  };
}

export default async function AreaPage(props) {
  const params = await props.params;
  const slug = params.area;
  const areaName = areaNameFromSlug(slug);

  if (!areaName) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-extrabold text-gray-900 mb-4">
            Area Not Found
          </h1>
          <p className="text-gray-500 mb-8">
            We couldn&apos;t find this area. Browse all areas below.
          </p>
          <Link
            href="/home-tutors-in-jammu"
            className="px-6 py-3 bg-primary text-white font-bold rounded-xl hover:bg-primary-dark transition-colors"
          >
            View All Areas
          </Link>
        </div>
      </div>
    );
  }

  const areaData = AREA_SEO_DATA[areaName];

  // Fetch tutors for this area
  let tutors = [];
  try {
    tutors = await getTutors({ area: areaName });
  } catch (error) {
    console.error(`Failed to fetch tutors for ${areaName}:`, error);
  }

  // Other areas for internal linking
  const otherAreas = Object.entries(AREA_SEO_DATA).filter(
    ([name]) => name !== areaName
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* JSON-LD Structured Data */}
      <JsonLd data={areaTutoringSchema(areaName, areaData)} />
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", url: SITE_URL },
          {
            name: "Home Tutors in Jammu",
            url: `${SITE_URL}/home-tutors-in-jammu`,
          },
          {
            name: `Tutors in ${areaName}`,
            url: `${SITE_URL}/home-tutors-in-jammu/${slug}`,
          },
        ])}
      />

      {/* Hero */}
      <section className="bg-gradient-to-r from-primary to-indigo-950 text-white py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Breadcrumb */}
          <nav className="mb-6 text-indigo-200 text-sm" aria-label="Breadcrumb">
            <ol className="flex items-center gap-2 flex-wrap">
              <li>
                <Link href="/" className="hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li>/</li>
              <li>
                <Link
                  href="/home-tutors-in-jammu"
                  className="hover:text-white transition-colors"
                >
                  Home Tutors in Jammu
                </Link>
              </li>
              <li>/</li>
              <li className="text-white font-medium">{areaName}</li>
            </ol>
          </nav>

          <h1 className="text-4xl sm:text-5xl font-extrabold mb-6 drop-shadow-md">
            Home Tutors in {areaName}, Jammu
          </h1>
          <p className="text-lg text-indigo-100 max-w-3xl leading-relaxed">
            {areaData.description}
          </p>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Left: Tutors */}
          <div className="lg:col-span-2">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 border-b pb-4">
              Available Tutors in {areaName}
            </h2>

            {tutors.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {tutors.map((tutor) => (
                  <TutorCard key={tutor.id} tutor={tutor} />
                ))}
              </div>
            ) : (
              <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 text-center">
                <div className="text-5xl mb-4">📚</div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  No tutors listed in {areaName} yet
                </h3>
                <p className="text-gray-500 mb-6">
                  Be the first tutor to register in {areaName}, or post a
                  requirement and let tutors find you.
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <Link
                    href="/become-tutor"
                    className="px-6 py-3 bg-primary text-white font-bold rounded-xl hover:bg-primary-dark transition-colors"
                  >
                    Register as Tutor
                  </Link>
                  <Link
                    href="/post-requirement"
                    className="px-6 py-3 bg-orange-100 text-orange-700 font-bold rounded-xl hover:bg-orange-200 transition-colors"
                  >
                    Post Requirement
                  </Link>
                </div>
              </div>
            )}

            <div className="mt-10 text-center">
              <Link
                href="/tutors"
                className="inline-flex items-center justify-center px-8 py-4 text-base font-bold text-white bg-primary rounded-full hover:bg-primary-dark transition-colors shadow-md"
              >
                Browse All Tutors in Jammu
              </Link>
            </div>

            {/* SEO Content Block */}
            <article className="mt-12 bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                About Home Tutoring in {areaName}
              </h2>
              <div className="prose prose-gray max-w-none text-gray-600 leading-relaxed space-y-4">
                <p>{areaData.description}</p>
                <p>
                  Finding a reliable home tutor in {areaName} is now easier than
                  ever with Tutor Nest. Our platform connects you directly with
                  qualified educators who teach in and around {areaName}. Whether
                  your child needs help with board exam preparation, competitive
                  exam coaching, or regular academic support, you&apos;ll find
                  the right tutor here.
                </p>
                {areaData.nearbyLandmarks.length > 0 && (
                  <p>
                    <strong>Nearby landmarks:</strong>{" "}
                    {areaData.nearbyLandmarks.join(", ")}. Tutors near these
                    locations are readily available on Tutor Nest.
                  </p>
                )}
              </div>
            </article>
          </div>

          {/* Right Sidebar */}
          <div className="space-y-8">
            {/* Popular Subjects */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
              <h3 className="text-lg font-bold text-gray-900 mb-4">
                Popular Subjects in {areaName}
              </h3>
              <div className="flex flex-wrap gap-2">
                {areaData.popularSubjects.map((subject) => (
                  <Link
                    key={subject}
                    href={`/tutors?area=${encodeURIComponent(areaName)}&subject=${encodeURIComponent(subject)}`}
                    className="px-3 py-1.5 bg-indigo-50 text-primary-dark text-sm rounded-full hover:bg-indigo-100 transition-colors font-medium"
                  >
                    {subject}
                  </Link>
                ))}
              </div>
            </div>

            {/* Nearby Landmarks */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
              <h3 className="text-lg font-bold text-gray-900 mb-4">
                Nearby Landmarks
              </h3>
              <ul className="space-y-2">
                {areaData.nearbyLandmarks.map((landmark) => (
                  <li
                    key={landmark}
                    className="flex items-center gap-2 text-gray-600 text-sm"
                  >
                    <span className="text-primary-light">📍</span>
                    {landmark}
                  </li>
                ))}
              </ul>
            </div>

            {/* Other Areas */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
              <h3 className="text-lg font-bold text-gray-900 mb-4">
                Tutors in Other Areas
              </h3>
              <ul className="space-y-2">
                {otherAreas.slice(0, 8).map(([name, data]) => (
                  <li key={name}>
                    <Link
                      href={`/home-tutors-in-jammu/${data.slug}`}
                      className="text-sm text-gray-600 hover:text-primary hover:underline transition-colors"
                    >
                      Home Tutors in {name}
                    </Link>
                  </li>
                ))}
                {otherAreas.length > 8 && (
                  <li>
                    <Link
                      href="/home-tutors-in-jammu"
                      className="text-sm text-primary font-semibold hover:underline"
                    >
                      View all areas →
                    </Link>
                  </li>
                )}
              </ul>
            </div>

            {/* CTA */}
            <div className="bg-gradient-to-br from-orange-50 to-amber-50 rounded-2xl border border-orange-100 p-8 text-center">
              <div className="text-3xl mb-3">📢</div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">
                Need a Tutor in {areaName}?
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                Post your requirement and tutors will reach out to you.
              </p>
              <Link
                href="/post-requirement"
                className="block w-full px-4 py-3 bg-orange-500 text-white font-bold rounded-xl hover:bg-orange-600 transition-colors"
              >
                Post Requirement
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
