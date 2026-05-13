import { SITE_URL } from "@/lib/seo-constants";

export const metadata = {
  title: "Become a Tutor in Jammu — Register on Tutor Nest JK",
  description:
    "Join Tutor Nest JK as a home tutor. List your profile for free and start receiving student leads from your area in Jammu. Reach students in Gandhi Nagar, Trikuta Nagar, Janipur & more.",
  keywords: [
    "become a tutor Jammu",
    "register as tutor Jammu",
    "tutor registration",
    "teach in Jammu",
    "tuition teacher Jammu",
    "part time teaching Jammu",
  ],
  alternates: {
    canonical: `${SITE_URL}/become-tutor`,
  },
  openGraph: {
    title: "Become a Tutor in Jammu — Register on Tutor Nest JK",
    description:
      "List your tutor profile for free on Tutor Nest JK. Receive student leads from your area in Jammu.",
    url: `${SITE_URL}/become-tutor`,
  },
};

export default function BecomeTutorLayout({ children }) {
  return children;
}
