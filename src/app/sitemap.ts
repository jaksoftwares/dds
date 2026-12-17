import type { MetadataRoute } from "next";
import { SITE } from "@/content/site";
import { caseStudies } from "@/content/work";

// Public pages only. /admin, /booking (personal links) and /api are excluded.
export default function sitemap(): MetadataRoute.Sitemap {
  const base = `https://${SITE.domain}`;
  const paths = [
    "/",
    "/digital-systems",
    "/advisory",
    "/venture-partnership",
    "/products",
    "/sectors",
    "/work",
    ...caseStudies.map((c) => `/work/${c.slug}`),
    "/approach",
    "/about",
    "/contact",
    "/privacy",
  ];
  return paths.map((p) => ({
    url: `${base}${p}`,
    lastModified: new Date(),
    changeFrequency: p === "/" ? "weekly" : "monthly",
    priority: p === "/" ? 1 : p.startsWith("/work/") ? 0.6 : 0.8,
  }));
}
