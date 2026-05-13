import PostRequirementClient from "./PostRequirementClient";
import { SITE_URL } from "@/lib/seo-constants";

export const metadata = {
  title: "Post Tuition Requirement in Jammu — Find Tutors Fast",
  description:
    "Need a home tutor in Jammu? Post your requirement on Tutor Nest JK — class, subject, area, and budget. Let top-rated tutors reach out to you instantly. 100% free.",
  alternates: {
    canonical: `${SITE_URL}/post-requirement`,
  },
  openGraph: {
    title: "Post Your Tuition Requirement in Jammu — Tutor Nest JK",
    description:
      "Find the perfect home tutor by posting your requirements. Quick, easy, and free for parents and students in Jammu.",
    url: `${SITE_URL}/post-requirement`,
  },
};

export default function PostRequirementPage() {
  return <PostRequirementClient />;
}
