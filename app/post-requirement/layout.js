import { SITE_URL } from "@/lib/seo-constants";

export const metadata = {
  title: "Post Tuition Requirement — Find a Tutor in Jammu",
  description:
    "Looking for a home tutor in Jammu? Post your tuition requirement for free and let verified tutors reach out to you. Specify your area, subject, and budget.",
  keywords: [
    "post tuition requirement Jammu",
    "find tutor Jammu",
    "need tutor Jammu",
    "tuition requirement",
    "home tuition request",
  ],
  alternates: {
    canonical: `${SITE_URL}/post-requirement`,
  },
  openGraph: {
    title: "Post Tuition Requirement — Find a Tutor in Jammu",
    description:
      "Post your tuition requirement for free on Tutor Nest JK. Let verified tutors reach out to you.",
    url: `${SITE_URL}/post-requirement`,
  },
};

export default function PostRequirementLayout({ children }) {
  return children;
}
