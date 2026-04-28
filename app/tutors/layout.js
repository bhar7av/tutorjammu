import { SITE_URL } from "@/lib/seo-constants";

export const metadata = {
  title: "Find Tutors in Jammu and Kashmir — Browse by Area & Subject",
  description:
    "Browse verified home tutors in Jammu and Kashmir. Filter by area and subject to find the perfect tutor near you. Gandhi Nagar, Rajbagh, Hyderpora & more. Free to use.",
  keywords: [
    "find tutors Jammu and Kashmir",
    "browse tutors J&K",
    "tutor listing Jammu",
    "tutor listing Srinagar",
    "home tutor near me J&K",
    "private tutor search",
  ],
  alternates: {
    canonical: `${SITE_URL}/tutors`,
  },
  openGraph: {
    title: "Find Tutors in Jammu and Kashmir — Browse by Area & Subject",
    description:
      "Browse verified home tutors in Jammu and Kashmir. Filter by area and subject. Contact on WhatsApp instantly.",
    url: `${SITE_URL}/tutors`,
  },
};

export default function TutorsLayout({ children }) {
  return children;
}
