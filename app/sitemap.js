import { SITE_URL, AREA_SEO_DATA } from "@/lib/seo-constants";
import { SUBJECTS, SKILLS } from "@/lib/constants";
import { getTutors } from "@/lib/firebase";

export const revalidate = 86400; // Cache the sitemap for 24 hours (86400 seconds)

export default async function sitemap() {
  const now = new Date().toISOString();

  // Static pages
  const staticPages = [
    {
      url: SITE_URL,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/tutors`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/home-tutors-in-jammu`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/become-tutor`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/post-requirement`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/login`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/signup`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  // Area-specific landing pages
  const areaPages = Object.values(AREA_SEO_DATA).map((area) => ({
    url: `${SITE_URL}/home-tutors-in-${area.city.toLowerCase().replace(/ /g, '-')}/${area.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  // Subject-specific landing pages
  const allSubjects = [...SUBJECTS, ...SKILLS];
  const subjectPages = allSubjects.map((subject) => ({
    url: `${SITE_URL}/tutors-for-${subject.toLowerCase().replace(/ /g, '-')}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  // Tutor public profiles
  const tutors = await getTutors();
  // Only index verified tutors
  const verifiedTutors = tutors.filter(t => t.isVerified);
  
  const tutorPages = verifiedTutors.map((tutor) => {
    // Handle Firebase Timestamps safely
    let modifiedDate = now;
    if (tutor.updatedAt && typeof tutor.updatedAt.toDate === 'function') {
      modifiedDate = tutor.updatedAt.toDate().toISOString();
    } else if (tutor.createdAt && typeof tutor.createdAt.toDate === 'function') {
      modifiedDate = tutor.createdAt.toDate().toISOString();
    } else if (typeof tutor.updatedAt === 'string') {
      modifiedDate = tutor.updatedAt;
    }

    return {
      url: `${SITE_URL}/tutor/${tutor.id}`,
      lastModified: modifiedDate,
      changeFrequency: "monthly",
      priority: 0.6,
    };
  });

  return [...staticPages, ...areaPages, ...subjectPages, ...tutorPages];
}
