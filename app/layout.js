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
import Breadcrumbs from "@/components/Breadcrumbs";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-poppins",
  display: "swap",
});

export const metadata = {
  title: {
    default: `${SITE_NAME} - ${SITE_TAGLINE}`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  metadataBase: new URL(SITE_URL),
  applicationName: "tutornestjk",
  keywords: ["home tutors", "Jammu", "Srinagar", "education", "tuition", "Tutor Nest JK"],
  authors: [{ name: SITE_NAME }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    title: `${SITE_NAME} - ${SITE_TAGLINE}`,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    siteName: SITE_NAME,
    images: [
      {
        url: "/logo.png",
        width: 800,
        height: 600,
        alt: SITE_NAME,
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} - ${SITE_TAGLINE}`,
    description: SITE_DESCRIPTION,
    images: ["/logo.png"],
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
    google: "0DFBDWgvMyv3RUENQRgAEtVG_qO9m32qV0eKLxwDE7Q",
  },
  category: "education",
  appleWebApp: {
    capable: true,
    title: SITE_NAME,
    statusBarStyle: "default",
  },
};

export const viewport = {
  themeColor: "#2563eb",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${poppins.variable} h-full antialiased`}>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.addEventListener('beforeinstallprompt', (e) => {
                // Prevent Chrome 67 and earlier from automatically showing the prompt
                e.preventDefault();
                // Stash the event so it can be triggered later.
                window.deferredPrompt = e;
              });
            `,
          }}
        />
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
          <main className="flex-1">
            <Breadcrumbs />
            {children}
          </main>
          <Footer />
          <ServiceWorkerRegistration />
        </AuthProvider>
      </body>
    </html>
  );
}
