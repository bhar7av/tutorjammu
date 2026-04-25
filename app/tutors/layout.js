import { SITE_URL } from "@/lib/seo-constants";

export const metadata = {
  title: "Find Tutors in Jammu — Browse by Area & Subject",
  description:
    "Browse verified home tutors in Jammu. Filter by area and subject to find the perfect tutor near you. Gandhi Nagar, Trikuta Nagar, Janipur & 15+ areas. Free to use.",
  keywords: [
    "find tutors Jammu",
    "browse tutors Jammu",
    "tutor listing Jammu",
    "home tutor near me Jammu",
    "private tutor search",
  ],
  alternates: {
    canonical: `${SITE_URL}/tutors`,
  },
  openGraph: {
    title: "Find Tutors in Jammu — Browse by Area & Subject",
    description:
      "Browse verified home tutors in Jammu. Filter by area and subject. Contact on WhatsApp instantly.",
    url: `${SITE_URL}/tutors`,
  },
};

export default function TutorsLayout({ children }) {
  return children;
}
