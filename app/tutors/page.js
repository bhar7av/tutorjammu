import TutorsPageClient from "./TutorsPageClient";
import { SITE_URL } from "@/lib/seo-constants";

export const metadata = {
  title: "Find Home Tutors in Jammu — Search by Area & Subject",
  description:
    "Browse verified home tutors in Jammu. Filter by area (Gandhi Nagar, Janipur, etc.), subject, and class. Contact tutors directly on WhatsApp for free.",
  alternates: {
    canonical: `${SITE_URL}/tutors`,
  },
  openGraph: {
    title: "Find Home Tutors in Jammu — Tutor Nest",
    description:
      "Search for the best home tutors in Jammu. Connect with experts for Mathematics, Science, English, and more. 100% free platform.",
    url: `${SITE_URL}/tutors`,
  },
};

export default function TutorsPage() {
  return <TutorsPageClient />;
}
