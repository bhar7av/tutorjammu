import { SITE_URL } from "@/lib/seo-constants";

export const metadata = {
  title: "Sign Up",
  description:
    "Create a free Tutor Nest JK account. Sign up as a student to find tutors, or as a tutor to start receiving student leads in Jammu.",
  alternates: {
    canonical: `${SITE_URL}/signup`,
  },
  robots: {
    index: false,
    follow: true,
  },
};

export default function SignupLayout({ children }) {
  return children;
}
