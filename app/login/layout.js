import { SITE_URL } from "@/lib/seo-constants";

export const metadata = {
  title: "Log In",
  description:
    "Log in to your Tutor Nest JK account to manage your tutor profile or view student leads.",
  alternates: {
    canonical: `${SITE_URL}/login`,
  },
  robots: {
    index: false,
    follow: true,
  },
};

export default function LoginLayout({ children }) {
  return children;
}
