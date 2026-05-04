import LoginClient from "./LoginClient";

export const metadata = {
  title: "Login | TutorNestJK",
  description: "Log in to your TutorNestJK account.",
  robots: {
    index: false,
    follow: true,
  },
};

export default function LoginPage() {
  return <LoginClient />;
}
