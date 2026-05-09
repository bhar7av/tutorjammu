import { getTutorById } from "@/lib/firebase";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { SITE_URL, SITE_NAME } from "@/lib/seo-constants";
import { JsonLd } from "@/components/JsonLd";
import TutorContactClient from "./TutorContactClient";

export async function generateMetadata(props) {
  const params = await props.params;
  const tutor = await getTutorById(params.id);

  if (!tutor) {
    return {
      title: "Tutor Not Found",
    };
  }

  const subjectsStr = tutor.subjects ? tutor.subjects.join(", ") : (tutor.skills ? tutor.skills.join(", ") : "");
  const title = `${tutor.name} - ${subjectsStr} Tutor in ${tutor.area} | ${SITE_NAME}`;
  const description = `${tutor.name} is an experienced tutor offering classes in ${subjectsStr} in ${tutor.area}. Contact directly to book a demo class.`;

  return {
    title,
    description,
    alternates: {
      canonical: `${SITE_URL}/tutor/${params.id}`,
    },
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/tutor/${params.id}`,
      type: "profile",
    },
    twitter: {
      card: "summary",
      title,
      description,
    },
  };
}

export default async function TutorProfilePage(props) {
  const params = await props.params;
  const tutor = await getTutorById(params.id);

  if (!tutor) {
    notFound();
  }

  // Structured Data for Tutor
  const tutorSchema = {
    "@context": "https://schema.org",
    "@type": "Person",
    "name": tutor.name,
    "jobTitle": tutor.category === "skill" ? "Skill Expert" : "Tutor",
    "address": {
      "@type": "PostalAddress",
      "addressLocality": tutor.area,
      "addressRegion": "Jammu and Kashmir",
      "addressCountry": "IN"
    },
    "description": tutor.bio || `Experienced tutor offering classes in ${tutor.area}.`,
    "offers": (tutor.subjects || tutor.skills || []).map(subject => ({
      "@type": "Offer",
      "name": `${subject} Tutoring`,
      "description": `Professional ${subject} classes in ${tutor.area}`,
      "itemOffered": {
        "@type": tutor.category === "skill" ? "Service" : "Course",
        "name": subject
      }
    }))
  };

  const getInitials = (name) => {
    return name?.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() || '?';
  };

  return (
    <>
      <JsonLd data={tutorSchema} />
      <div className="max-w-4xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
        <Link href="/tutors" className="inline-flex items-center text-sm font-semibold text-primary hover:text-primary-dark mb-8 transition-colors">
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to Tutors
        </Link>

        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-primary/10 to-purple-500/10 h-32 sm:h-48 relative">
            {tutor.isVerified && (
              <div className="absolute top-4 right-4 bg-white/80 backdrop-blur px-3 py-1.5 rounded-full shadow-sm flex items-center gap-1.5 border border-white">
                <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <span className="text-xs font-bold text-gray-700">Verified</span>
              </div>
            )}
          </div>
          
          <div className="px-6 sm:px-10 pb-10">
            <div className="relative flex justify-between items-end -mt-16 sm:-mt-20 mb-6">
              <div className="w-32 h-32 sm:w-40 sm:h-40 bg-white rounded-full p-2 shadow-md">
                {tutor.photoURL ? (
                  <div className="relative w-full h-full rounded-full overflow-hidden bg-gray-100">
                    <Image src={tutor.photoURL} alt={tutor.name} fill className="object-cover" />
                  </div>
                ) : (
                  <div className="w-full h-full rounded-full bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center text-white text-4xl sm:text-5xl font-bold shadow-inner">
                    {getInitials(tutor.name)}
                  </div>
                )}
              </div>
              <div className="pb-4">
                <TutorContactClient tutor={tutor} />
              </div>
            </div>

            <div>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-2">
                {tutor.name}
              </h1>
              <div className="flex flex-wrap items-center gap-3 text-gray-600 mb-6">
                <span className="flex items-center gap-1">
                  <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  {tutor.area}
                </span>
                <span className="text-gray-300">•</span>
                <span className="flex items-center gap-1 font-medium bg-gray-100 px-3 py-1 rounded-full text-sm">
                  {tutor.mode === "Both" ? "Online & Offline" : tutor.mode}
                </span>
                {tutor.experience && (
                  <>
                    <span className="text-gray-300">•</span>
                    <span className="text-sm">{tutor.experience} years exp.</span>
                  </>
                )}
              </div>

              {tutor.bio && (
                <div className="mb-8 bg-gray-50 p-6 rounded-2xl border border-gray-100">
                  <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2">About</h3>
                  <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">{tutor.bio}</p>
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-8">
                <div>
                  <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3">
                    {tutor.category === "skill" ? "Skills Offered" : "Subjects"}
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {(tutor.subjects || tutor.skills || []).map((item, idx) => (
                      <span key={idx} className="px-3 py-1.5 bg-primary/5 text-primary border border-primary/10 rounded-lg text-sm font-medium">
                        {item}
                      </span>
                    ))}
                  </div>
                </div>

                {tutor.classes && tutor.classes.length > 0 && (
                  <div>
                    <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3">Classes</h3>
                    <div className="flex flex-wrap gap-2">
                      {tutor.classes.map((cls, idx) => (
                        <span key={idx} className="px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium">
                          {cls}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
