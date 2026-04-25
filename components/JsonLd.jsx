import { SITE_URL, SITE_NAME } from "@/lib/seo-constants";

/**
 * Renders a JSON-LD script tag for structured data.
 * Pass any valid schema.org data object.
 */
export function JsonLd({ data }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

/**
 * LocalBusiness + EducationalOrganization schema for the platform.
 */
export function localBusinessSchema() {
  return {
    "@context": "https://schema.org",
    "@type": ["LocalBusiness", "EducationalOrganization"],
    name: SITE_NAME,
    description:
      "Hyperlocal platform connecting students with home tutors in Jammu. Search by area, pick a subject, and chat on WhatsApp.",
    url: SITE_URL,
    logo: `${SITE_URL}/favicon.ico`,
    image: `${SITE_URL}/hero_bg.png`,
    telephone: "+91-8493988985",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Jammu",
      addressRegion: "Jammu & Kashmir",
      addressCountry: "IN",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: 32.7266,
      longitude: 74.857,
    },
    areaServed: {
      "@type": "City",
      name: "Jammu",
      "@id": "https://en.wikipedia.org/wiki/Jammu",
    },
    priceRange: "Free",
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday",
      ],
      opens: "00:00",
      closes: "23:59",
    },
    sameAs: [],
  };
}

/**
 * WebSite schema with SearchAction for Google Sitelinks Searchbox.
 */
export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
    description:
      "Find home tutors in Jammu. Search by area and subject, connect on WhatsApp instantly.",
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}/tutors?area={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

/**
 * FAQPage schema from FAQ data array.
 */
export function faqSchema(faqItems) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqItems.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

/**
 * BreadcrumbList schema.
 * @param {Array<{name: string, url: string}>} items - breadcrumb items
 */
export function breadcrumbSchema(items) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

/**
 * EducationalOrganization schema for area-specific pages.
 */
export function areaTutoringSchema(areaName, areaData) {
  return {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    name: `Home Tutors in ${areaName}, Jammu`,
    description: areaData.description,
    url: `${SITE_URL}/home-tutors-in-jammu/${areaData.slug}`,
    address: {
      "@type": "PostalAddress",
      addressLocality: areaName,
      addressRegion: "Jammu",
      addressCountry: "IN",
    },
    areaServed: {
      "@type": "Place",
      name: `${areaName}, Jammu`,
    },
    parentOrganization: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
    },
  };
}
