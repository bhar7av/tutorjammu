export default function manifest() {
  return {
    name: "Tutor Nest — Find Home Tutors Near You",
    short_name: "Tutor Nest",
    description:
      "Connect with trusted home tutors in Jammu on Tutor Nest. Search by area and subject, chat on WhatsApp instantly.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#f9fafb",
    theme_color: "#2563eb",
    categories: ["education", "lifestyle"],
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-384.png",
        sizes: "384x384",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512.png",
        sizes: "1024x1024",
        type: "image/jpeg",
        purpose: "any",
      },
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icon-512.png",
        sizes: "1024x1024",
        type: "image/jpeg",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      {
        name: "Find Tutors",
        short_name: "Tutors",
        url: "/tutors",
        icons: [{ src: "/icon-192.png", sizes: "192x192" }],
      },
      {
        name: "Post Requirement",
        short_name: "Post",
        url: "/post-requirement",
        icons: [{ src: "/icon-192.png", sizes: "192x192" }],
      },
    ],
  };
}
