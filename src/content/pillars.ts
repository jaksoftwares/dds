// Four integrated pillars (brief section 3). Copy is taken from the brief.

export type Pillar = {
  slug: "digital-systems" | "advisory" | "venture-partnership" | "digital-products";
  title: string;
  headline: string;
  intro: string;
  cardLine: string;
  href: string;
};

export const pillars: Pillar[] = [
  {
    slug: "digital-systems",
    title: "Digital Systems",
    headline: "The systems organizations run on.",
    intro:
      "We design, engineer, deploy and maintain the systems organizations run on, designed around how each organization works, engineered to scale, and supported for the long term.",
    cardLine: "Websites, applications, business systems, sector systems, platforms, integrations, automation and AI, cloud and support.",
    href: "/digital-systems",
  },
  {
    slug: "advisory",
    title: "Technology & Business Advisory",
    headline: "Clear direction for every technology decision.",
    intro:
      "We guide the decisions that shape how an organization operates, invests in technology and grows.",
    cardLine: "Digital transformation, technology audits, process design, business strategy and team training.",
    href: "/advisory",
  },
  {
    slug: "venture-partnership",
    title: "Venture Partnership",
    headline: "From idea to established enterprise.",
    intro:
      "For founders and entrepreneurs with a vision. We shape the idea, build the business and its systems, and stay as a partner through growth.",
    cardLine: "We take a founder from concept to launch and stay on as the business grows.",
    href: "/venture-partnership",
  },
  {
    slug: "digital-products",
    title: "Digital Products",
    headline: "Digital products for sustainability and efficiency.",
    intro:
      "Digital products built to solve problems shared across sectors. They launch over time.",
    cardLine: "Products for sustainability and efficiency. Launching over time.",
    href: "/products",
  },
];
