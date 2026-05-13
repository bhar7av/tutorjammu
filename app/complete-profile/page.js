import CompleteProfileClient from "./CompleteProfileClient";
import { SITE_URL } from "@/lib/seo-constants";

export const metadata = {
  title: "Complete Your Student Profile — Tutor Nest JK",
  description: "Complete your student profile to help us find the best tutors for you.",
  alternates: {
    canonical: `${SITE_URL}/complete-profile`,
  },
};

export default function CompleteProfilePage() {
  return <CompleteProfileClient />;
}
