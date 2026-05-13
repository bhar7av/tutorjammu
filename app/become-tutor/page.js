import BecomeTutorClient from "./BecomeTutorClient";
import { SITE_URL } from "@/lib/seo-constants";

export const metadata = {
  title: "Become a Home Tutor in Jammu — Register Now",
  description:
    "Join Tutor Nest JK as a home tutor in Jammu. Register your profile, list your subjects and areas, and start receiving student leads directly on WhatsApp. 100% free.",
  alternates: {
    canonical: `${SITE_URL}/become-tutor`,
  },
  openGraph: {
    title: "Become a Home Tutor in Jammu — Join Tutor Nest JK",
    description:
      "Are you a tutor in Jammu? Register on Tutor Nest JK to find students in your area. No commission, no hidden fees.",
    url: `${SITE_URL}/become-tutor`,
  },
};

export default function BecomeTutorPage() {
  return <BecomeTutorClient />;
}
