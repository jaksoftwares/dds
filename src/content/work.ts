// Case studies (brief 6.8). Only the summaries from the brief are published.
// Results, challenge and quotes are added when the client confirms them.

export type CaseStudy = {
  slug: string;
  title: string;
  tags: string[];
  summary: string;
  image: string;
};

export const caseStudies: CaseStudy[] = [
  {
    slug: "connectmtaani",
    title: "ConnectMtaani",
    tags: ["Platform", "Employment"],
    summary: "Connects informal-sector workers with nearby businesses that need them.",
    image: "/work/connectmtaani.png",
  },
  {
    slug: "smarttraffic-ai",
    title: "SmartTraffic AI",
    tags: ["AI System", "Mobility"],
    summary: "AI traffic management to ease congestion and improve road safety in cities.",
    image: "/work/smarttraffic-ai.png",
  },
  {
    slug: "dovepeak-institute",
    title: "Dovepeak Institute",
    tags: ["E-learning", "Education"],
    summary: "Hands-on technology training, online and in person.",
    image: "/work/dovepeak-institute.png",
  },
  {
    slug: "tripatite-interiors",
    title: "Tripatite Interiors",
    tags: ["Website", "Interiors"],
    summary: "An online presence for an interior design firm.",
    image: "/work/tripatite-interiors.png",
  },
];

export function getCaseStudy(slug: string): CaseStudy | undefined {
  return caseStudies.find((c) => c.slug === slug);
}
