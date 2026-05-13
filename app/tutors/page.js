import TutorsPageClient from "./TutorsPageClient";
import { SITE_URL } from "@/lib/seo-constants";

export async function generateMetadata(props) {
  const searchParams = await props.searchParams;
  const area = searchParams?.area || "";
  const subject = searchParams?.subject || "";
  const category = searchParams?.category || "";

  let titleStr = "Find Home Tutors in Jammu and Kashmir";
  let descStr = "Browse verified home tutors in Jammu and Kashmir. Filter by area, subject, and class. Contact tutors directly on WhatsApp for free.";

  if (area && subject) {
    titleStr = `${subject} Tutors in ${area} | Tutor Nest JK`;
    descStr = `Find the best ${subject} tutors in ${area}, Jammu and Kashmir. Connect directly on WhatsApp.`;
  } else if (area) {
    titleStr = `Home Tutors in ${area} | Tutor Nest JK`;
    descStr = `Find experienced home tutors in ${area}. Contact directly for a free demo class.`;
  } else if (subject) {
    titleStr = `${subject} Tutors in Jammu and Kashmir | Tutor Nest JK`;
    descStr = `Looking for ${subject} tutors? Browse verified teachers across J&K.`;
  } else if (category === "skill") {
    titleStr = "Find Skill & Hobby Experts in J&K | Tutor Nest JK";
    descStr = "Learn baking, yoga, guitar, and more from verified experts in Jammu and Kashmir.";
  }

  return {
    title: titleStr,
    description: descStr,
    alternates: {
      canonical: `${SITE_URL}/tutors`,
    },
    openGraph: {
      title: titleStr,
      description: descStr,
      url: `${SITE_URL}/tutors`,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: titleStr,
      description: descStr,
    },
  };
}

export default function TutorsPage() {
  return <TutorsPageClient />;
}
