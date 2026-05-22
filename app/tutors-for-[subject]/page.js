export const dynamic = "force-dynamic";

import Link from "next/link";
import TutorCard from "@/components/TutorCard";
import { getTutors } from "@/lib/firebase";
import { SUBJECTS, SKILLS } from "@/lib/constants";
import { SITE_URL } from "@/lib/seo-constants";
import { JsonLd } from "@/components/JsonLd";

// Helper to get actual subject name from slug
const getSubjectFromSlug = (slug) => {
  const allSubjects = [...SUBJECTS, ...SKILLS];
  return allSubjects.find(s => s.toLowerCase().replace(/ /g, '-') === slug) || null;
};

// Pre-render all subject pages at build time
export function generateStaticParams() {
  const allSubjects = [...SUBJECTS, ...SKILLS];
  return allSubjects.map((subject) => ({
    subject: subject.toLowerCase().replace(/ /g, '-'),
  }));
}

// Dynamic metadata per subject
export async function generateMetadata(props) {
  const params = await props.params;
  const slug = params.subject;
  const subjectName = getSubjectFromSlug(slug);

  if (!subjectName) {
    return {
      title: "Subject Not Found",
      description: "The subject page you're looking for doesn't exist.",
    };
  }

  const isSkill = SKILLS.includes(subjectName);
  const type = isSkill ? "Experts" : "Tutors";

  return {
    title: `Best ${subjectName} ${type} in Jammu and Kashmir | Tutor Nest JK`,
    description: `Find top-rated ${subjectName} ${type.toLowerCase()} for home tuition or online classes. Connect with experienced ${subjectName} educators directly.`,
    keywords: [
      `${subjectName.toLowerCase()} tutor`,
      `${subjectName.toLowerCase()} tuition`,
      `learn ${subjectName.toLowerCase()}`,
      `${subjectName.toLowerCase()} home tutor`,
      `best ${subjectName.toLowerCase()} teacher`,
    ],
    alternates: {
      canonical: `${SITE_URL}/tutors-for-${slug}`,
    },
    openGraph: {
      title: `${subjectName} ${type} in Jammu and Kashmir`,
      description: `Find experienced ${subjectName} ${type.toLowerCase()} in J&K. Connect on WhatsApp instantly.`,
      url: `${SITE_URL}/tutors-for-${slug}`,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `Best ${subjectName} ${type} in J&K`,
      description: `Find experienced ${subjectName} ${type.toLowerCase()} near you.`,
    },
  };
}

export default async function SubjectPage(props) {
  const params = await props.params;
  const slug = params.subject;
  const subjectName = getSubjectFromSlug(slug);

  if (!subjectName) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center px-4">
        <h1 className="text-4xl font-extrabold text-gray-900 mb-4 text-center">
          Subject Not Found
        </h1>
        <p className="text-gray-500 mb-8 text-center max-w-md">
          We couldn&apos;t find tutors for this subject. It may have been removed or renamed.
        </p>
        <Link
          href="/tutors"
          className="px-8 py-3 bg-primary text-white font-bold rounded-xl hover:bg-primary-dark transition-colors"
        >
          View All Tutors
        </Link>
      </div>
    );
  }

  const isSkill = SKILLS.includes(subjectName);

  let tutors = [];
  try {
    // Fetch tutors and filter by subject/skill
    tutors = await getTutors({ 
      [isSkill ? "skills" : "subject"]: subjectName,
      category: isSkill ? "skill" : "academic"
    });
  } catch (error) {
    console.error(`Failed to fetch tutors for ${subjectName}:`, error);
  }

  // Collection Schema
  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "name": `${subjectName} Tutors`,
    "description": `A list of ${subjectName} tutors available for home and online tuition.`,
    "url": `${SITE_URL}/tutors-for-${slug}`
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-16">
      <JsonLd data={collectionSchema} />
      
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-indigo-900 to-purple-900 text-white py-16 sm:py-24 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-primary/20 rounded-full blur-3xl translate-y-1/2 -translate-x-1/3" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/10 backdrop-blur text-white rounded-full text-xs font-bold mb-6 tracking-wider uppercase border border-white/20">
            {isSkill ? "Skill Expert" : "Academic Subject"}
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold mb-6 tracking-tight">
            Best <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-200 to-orange-400">{subjectName}</span> {isSkill ? "Experts" : "Tutors"}
          </h1>
          <p className="text-lg sm:text-xl text-indigo-100 max-w-2xl mx-auto font-light">
            Find the perfect {subjectName.toLowerCase()} teacher for your needs. Connect instantly and book a free demo class today.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 -mt-8">
        {tutors.length > 0 ? (
          <>
            <div className="flex items-center justify-between mb-8 px-2">
              <h2 className="text-xl font-bold text-gray-800">
                Found {tutors.length} {tutors.length === 1 ? "Tutor" : "Tutors"}
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {tutors.map((tutor) => (
                <div key={tutor.id} className="h-full">
                  <TutorCard tutor={tutor} />
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="bg-white rounded-3xl p-12 text-center shadow-sm border border-gray-100 mt-8">
            <div className="text-6xl mb-6">🔍</div>
            <h3 className="text-2xl font-bold text-gray-900 mb-3">No tutors found for {subjectName}</h3>
            <p className="text-gray-500 mb-8 max-w-md mx-auto">
              We currently don&apos;t have any tutors listed for {subjectName}. Post your requirement and we will find one for you!
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Link
                href="/post-requirement"
                className="px-8 py-4 bg-primary text-white font-bold rounded-xl hover:bg-primary-dark transition-all shadow-lg hover:-translate-y-1"
              >
                Post Your Requirement
              </Link>
              <Link
                href="/tutors"
                className="px-8 py-4 bg-gray-50 text-gray-700 font-bold rounded-xl border border-gray-200 hover:bg-gray-100 transition-all"
              >
                Browse All Tutors
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
