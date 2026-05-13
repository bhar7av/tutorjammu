import SignupClient from "./SignupClient";

export const metadata = {
  title: "Create Account | Tutor Nest JK",
  description: "Join Tutor Nest JK and connect with home tutors in Jammu.",
  robots: {
    index: false,
    follow: true,
  },
};

export default function SignupPage() {
  return <SignupClient />;
}
