// Partners and clients shown on the home page and in the About section.
// Only `published: true` entries appear. Add a `note` (what we built together)
// once the partner has confirmed it, and a logo in public/partners/ if they supply one.

export type Partner = {
  name: string;
  note?: string;
  published: boolean;
};

export const partners: Partner[] = [
  { name: "JKUAT Social Robotics", published: true },
  { name: "Kapuletu Systems", published: true },
  { name: "Fasthub Computers", published: true },
  { name: "Kellian Autogarage", published: true },
  { name: "Jesus Come Revival Ministries", published: true },
  { name: "Kids Beyond Limit", published: true },
  { name: "Opulence by Seruya", published: true },
  { name: "AAAN", published: true },
  { name: "Livingspot", published: true },
  { name: "Tripatite Interiors", published: true },
];

export function publishedPartners(): Partner[] {
  return partners.filter((p) => p.published);
}
