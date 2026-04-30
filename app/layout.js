import { Poppins } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { AuthProvider } from "@/components/AuthContext";
import ServiceWorkerRegistration from "@/components/ServiceWorkerRegistration";
import InstallPrompt from "@/components/InstallPrompt";
import { SITE_URL, SITE_NAME, SITE_DESCRIPTION, SITE_TAGLINE } from "@/lib/seo-constants";
import GoogleAnalytics from "@/components/GoogleAnalytics";
import InitialScreen from "@/components/InitialScreen";
import ProfileUpdatePrompt from "@/components/ProfileUpdatePrompt";
import NotificationManager from "@/components/NotificationManager";
import TutorAnnouncements from "@/components/TutorAnnouncements";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-poppins",
  display: "swap",
});

export const metadata = {
  title: `${SITE_NAME} - ${SITE_TAGLINE}`,
  description: SITE_DESCRIPTION,
  metadataBase: new URL(SITE_URL),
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
        <meta name="apple-mobile-web-app-title" content={SITE_NAME} />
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
          <NotificationManager />
          <TutorAnnouncements />
          <Navbar />
          <ProfileUpdatePrompt />
          <main className="flex-1">{children}</main>
          <Footer />
          <ServiceWorkerRegistration />
        </AuthProvider>
      </body>
    </html>
  );
}
