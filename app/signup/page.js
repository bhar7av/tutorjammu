import SignupClient from "./SignupClient";

export const metadata = {
  title: "Create Account | TutorNestJK",
  description: "Join TutorNestJK and connect with home tutors in Jammu.",
  robots: {
    index: false,
    follow: true,
  },
};

export default function SignupPage() {
  return <SignupClient />;
}
