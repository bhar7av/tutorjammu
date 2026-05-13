import LoginClient from "./LoginClient";

export const metadata = {
  title: "Login | Tutor Nest JK",
  description: "Log in to your Tutor Nest JK account.",
  robots: {
    index: false,
    follow: true,
  },
};

export default function LoginPage() {
  return <LoginClient />;
}
