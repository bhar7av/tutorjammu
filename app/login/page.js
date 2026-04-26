import LoginClient from "./LoginClient";

export const metadata = {
  title: "Login | Tutor Nest",
  description: "Log in to your Tutor Nest account.",
  robots: {
    index: false,
    follow: true,
  },
};

export default function LoginPage() {
  return <LoginClient />;
}
