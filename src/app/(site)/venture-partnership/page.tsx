import type { Metadata } from "next";
import ButtonLink from "@/components/site/ButtonLink";
import Section from "@/components/site/Section";
import SectionHeader from "@/components/site/SectionHeader";
import { ventureStages } from "@/content/venture";

export const metadata: Metadata = {
  title: "Venture Partnership",
  description: "For founders with a vision: we shape the idea, build the business and its systems, and stay on as a partner as it grows.",
  alternates: { canonical: "/venture-partnership" },
};

export default function VenturePartnershipPage() {
  return (
    <>
      <Section tone="navy">
        <SectionHeader as="h1"
          tone="navy"
          eyebrow="Pillar 03"
          title="From idea to established enterprise."
          intro="For founders and entrepreneurs with a vision. We shape the idea, build the business and its systems, and stay as a partner through growth."
        />
        <div className="mt-8">
          <ButtonLink href="/contact?need=venture_partnership#book">Tell us your idea</ButtonLink>
        </div>
      </Section>

      <Section tone="light">
        <SectionHeader eyebrow="The path" title="Five stages, one partner." />
        <ol className="mt-12 grid gap-4 md:grid-cols-5">
          {ventureStages.map((s) => (
            <li key={s.number} className="rounded-xl border border-dp-line bg-dp-white p-6">
              <p className="text-sm font-bold text-dp-orange-text">{s.number}</p>
              <h2 className="mt-2 text-xl font-extrabold text-dp-navy">{s.name}</h2>
              <p className="mt-2 text-[15px] text-dp-ink-3">{s.focus}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section tone="white">
        <SectionHeader eyebrow="Who it is for" title="Founders, entrepreneurs and early-stage startups." />
        <p className="mt-6 max-w-3xl text-lg text-dp-ink-3">
          If you have an idea and want it to become a business that lasts, start here. We will look at the idea, the
          market, and what it takes to build it.
        </p>
        <div className="mt-8">
          <ButtonLink href="/contact?need=venture_partnership#book">Tell us your idea</ButtonLink>
        </div>
      </Section>
    </>
  );
}
