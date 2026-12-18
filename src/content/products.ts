// Products shown in the hero carousel and on /products.
// Only `published: true` entries appear on the site. Draft entries are kept
// here as a checklist: add a one-line description, a link and an image
// (in public/products/), then set published to true.

export type Product = {
  slug: string;
  name: string;
  category: string;
  line: string;
  href: string;
  image?: string;
  published: boolean;
};

export const products: Product[] = [
  {
    slug: "connectmtaani",
    name: "ConnectMtaani",
    category: "Platform",
    line: "Connects informal-sector workers with nearby businesses that need them.",
    href: "/work/connectmtaani",
    image: "/work/connectmtaani.png",
    published: true,
  },
  {
    slug: "smarttraffic-ai",
    name: "SmartTraffic AI",
    category: "AI system",
    line: "AI traffic management to ease congestion and improve road safety in cities.",
    href: "/work/smarttraffic-ai",
    image: "/work/smarttraffic-ai.png",
    published: true,
  },
  {
    slug: "dovepeak-institute",
    name: "Dovepeak Institute",
    category: "E-learning",
    line: "Hands-on technology training, online and in person.",
    href: "/work/dovepeak-institute",
    image: "/work/dovepeak-institute.png",
    published: true,
  },
  // Drafts: awaiting description, link and image from the company.
  { slug: "invoiceflow", name: "InvoiceFlow", category: "", line: "", href: "", published: false },
  { slug: "blushly", name: "Blushly", category: "", line: "", href: "", published: false },
  { slug: "dovemail", name: "Dovemail", category: "", line: "", href: "", published: false },
  { slug: "kapuletu", name: "KapuLetu", category: "", line: "", href: "", published: false },
];

export function publishedProducts(): Product[] {
  return products.filter((p) => p.published);
}
