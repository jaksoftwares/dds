import type { MetadataRoute } from "next";
import { SITE } from "@/content/site";
import { caseStudies } from "@/content/work";
import { getPublishedUpdates } from "@/lib/updates";

// Reads published updates from the database, so it is generated per request.
export const dynamic = "force-dynamic";

// Public pages only. /admin, /booking (personal links) and /api are excluded.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = `https://${SITE.domain}`;
  const updates = await getPublishedUpdates();
  const paths = [
    "/",
    "/digital-systems",
    "/advisory",
    "/venture-partnership",
    "/products",
    "/sectors",
    "/work",
    ...caseStudies.map((c) => `/work/${c.slug}`),
    "/updates",
    ...updates.map((u) => `/updates/${u.slug}`),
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
