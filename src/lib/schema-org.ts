import { SITE } from "@/content/site";
import { systems } from "@/content/systems";

const base = `https://${SITE.domain}`;

/** Organization and local business facts, from the single source in content/site. */
export function organizationSchema() {
  const sameAs = Object.values(SITE.social).filter((u) => u.length > 0);
  return {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": `${base}/#organization`,
    name: SITE.name,
    url: base,
    logo: `${base}/brand/logos/logo-horizontal-color.png`,
    description: SITE.description,
    email: SITE.email,
    telephone: SITE.phoneIntl,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Nairobi",
      addressCountry: "KE",
    },
    areaServed: "KE",
    openingHoursSpecification: [
      { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "08:00", closes: "17:00" },
      { "@type": "OpeningHoursSpecification", dayOfWeek: "Saturday", opens: "09:00", closes: "17:00" },
    ],
    ...(sameAs.length ? { sameAs } : {}),
  };
}

/** The Digital Systems pillar as a Service, listing the eight system categories. */
export function digitalSystemsSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "Digital systems",
    serviceType: "Custom software and digital systems",
    provider: { "@id": `${base}/#organization` },
    areaServed: "KE",
    url: `${base}/digital-systems`,
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Digital systems",
      itemListElement: systems.map((s) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: s.title },
      })),
    },
  };
}
