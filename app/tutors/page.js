import TutorsPageClient from "./TutorsPageClient";
import { SITE_URL } from "@/lib/seo-constants";

export const metadata = {
  title: "Find Home Tutors in Jammu and Kashmir — Search by Area & Subject",
  description:
    "Browse verified home tutors in Jammu and Kashmir. Filter by area (Gandhi Nagar, Rajbagh, Janipur, etc.), subject, and class. Contact tutors directly on WhatsApp for free.",
  alternates: {
    canonical: `${SITE_URL}/tutors`,
  },
  openGraph: {
    title: "Find Home Tutors in Jammu and Kashmir — TutorNestJK",
    description:
      "Search for the best home tutors in Jammu and Kashmir. Connect with experts for Mathematics, Science, English, and more. 100% free platform.",
    url: `${SITE_URL}/tutors`,
  },
};

export default function TutorsPage() {
  return <TutorsPageClient />;
}
