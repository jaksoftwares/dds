import type { Metadata } from "next";
import Link from "next/link";
import ButtonLink from "@/components/site/ButtonLink";
import Section from "@/components/site/Section";
import SectionHeader from "@/components/site/SectionHeader";
import { sectors } from "@/content/sectors";

export const metadata: Metadata = {
  title: "Sectors",
  description: "Digital systems for education, health, finance and SACCOs, agriculture, retail, public sector, NGOs, faith-based organizations, real estate, transport, hospitality, manufacturing, energy and professional services.",
  alternates: { canonical: "/sectors" },
};

export default function SectorsPage() {
  return (
    <>
      <Section tone="navy">
        <SectionHeader as="h1"
          tone="navy"
          eyebrow="Sectors"
          title="Built for every sector of the economy."
          intro="Entrepreneurs, startups, SMEs, enterprises, institutions, NGOs and the public sector."
        />
      </Section>
      <Section tone="light">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sectors.map((s) => (
            <li key={s.slug} id={s.slug} className="scroll-mt-28 rounded-xl border border-dp-line bg-dp-white p-6">
              <h2 className="text-lg font-extrabold text-dp-navy">{s.name}</h2>
              <p className="mt-2 text-[15px] leading-relaxed text-dp-ink-3">{s.builds}</p>
              <Link href="/contact?need=digital_systems#book" className="mt-4 inline-block font-bold text-dp-navy underline hover:text-dp-orange-text">
                Talk about your {s.name.toLowerCase()} system
              </Link>
            </li>
          ))}
        </ul>
      </Section>
      <Section tone="navy">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-2xl font-extrabold sm:text-3xl">Don&apos;t see your sector?</h2>
          <ButtonLink href="/contact#book">Book a free consultation</ButtonLink>
        </div>
      </Section>
    </>
  );
}
