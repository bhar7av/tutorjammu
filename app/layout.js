import { Poppins } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { AuthProvider } from "@/components/AuthContext";
import ServiceWorkerRegistration from "@/components/ServiceWorkerRegistration";
import InstallPrompt from "@/components/InstallPrompt";
import { SITE_URL, SITE_NAME } from "@/lib/seo-constants";
import GoogleAnalytics from "@/components/GoogleAnalytics";
import InitialScreen from "@/components/InitialScreen";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-poppins",
  display: "swap",
});

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Tutor Nest — Find Home Tutors Near You in Jammu",
    template: "%s | Tutor Nest",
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
  authors: [{ name: "Tutor Nest", url: SITE_URL }],
  creator: "Tutor Nest",
  publisher: "Tutor Nest",
  formatDetection: {
    telephone: true,
    email: false,
  },
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    title: "Tutor Nest — Find Home Tutors Near You in Jammu",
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
        alt: "Tutor Nest — Find Home Tutors in Jammu",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Tutor Nest — Find Home Tutors Near You in Jammu",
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
  verification: {
    // PASTE YOUR GOOGLE SEARCH CONSOLE VERIFICATION CODE HERE:
    // 1. Go to https://search.google.com/search-console
    // 2. Add your property (URL)
    // 3. Choose "HTML tag" verification method
    // 4. Copy the content value (e.g., "xxxx-xxxx-xxxx-xxxx") and paste it below:
    google: "0DFBDWgvMyv3RUENQRgAEtVG_qO9m32qV0eKLxwDE7Q",
  },
  category: "education",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${poppins.variable} h-full antialiased`}>
      <head>
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="Tutor Nest" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="theme-color" content="#2563eb" />
        <link rel="manifest" href="/manifest.webmanifest" />
      </head>
      <body className="min-h-full flex flex-col font-sans">
        {/* Google Analytics - Replace G-XXXXXXXXXX with your Measurement ID */}
        <GoogleAnalytics gaId="G-5ZQFXNHWGF" />
        <AuthProvider>
          <InitialScreen />
          <InstallPrompt />
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <ServiceWorkerRegistration />
        </AuthProvider>
      </body>
    </html>
  );
}
