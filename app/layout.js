import { Poppins } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { AuthProvider } from "@/components/AuthContext";
import ServiceWorkerRegistration from "@/components/ServiceWorkerRegistration";
import { SITE_URL, SITE_NAME } from "@/lib/seo-constants";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-poppins",
  display: "swap",
});

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "TutorJammu — Find Home Tutors Near You in Jammu",
    template: "%s | TutorJammu",
  },
  description:
    "Connect with trusted home tutors in Jammu. Search by area and subject, chat on WhatsApp instantly. Gandhi Nagar, Trikuta Nagar, Janipur & more.",
  keywords: [
    "tutor Jammu",
    "home tutor Jammu",
    "tuition Jammu",
    "private tutor Jammu",
    "home tuition in Jammu",
    "Gandhi Nagar tutor",
    "Trikuta Nagar tutor",
    "Janipur tutor",
    "Bakshi Nagar tutor",
    "math tutor Jammu",
    "physics tutor Jammu",
    "science tutor Jammu",
    "tuition centre Jammu",
    "private tuition near me",
    "best tutor in Jammu",
  ],
  authors: [{ name: "TutorJammu", url: SITE_URL }],
  creator: "TutorJammu",
  publisher: "TutorJammu",
  formatDetection: {
    telephone: true,
    email: false,
  },
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    title: "TutorJammu — Find Home Tutors Near You in Jammu",
    description:
      "Hyperlocal platform connecting students with home tutors in Jammu. Search by area, pick a subject, and chat on WhatsApp — it's that simple.",
    url: SITE_URL,
    siteName: SITE_NAME,
    type: "website",
    locale: "en_IN",
    images: [
      {
        url: "/hero_bg.png",
        width: 1200,
        height: 630,
        alt: "TutorJammu — Find Home Tutors in Jammu",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "TutorJammu — Find Home Tutors Near You in Jammu",
    description:
      "Connect with trusted home tutors in Jammu. Search by area and subject, chat on WhatsApp instantly.",
    images: ["/hero_bg.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  // Uncomment and add your verification code when ready:
  // verification: {
  //   google: "your-google-search-console-verification-code",
  // },
  category: "education",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${poppins.variable} h-full antialiased`}>
      <head>
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="TutorJammu" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="theme-color" content="#2563eb" />
      </head>
      <body className="min-h-full flex flex-col font-sans">
        <AuthProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </AuthProvider>
        <ServiceWorkerRegistration />
      </body>
    </html>
  );
}
