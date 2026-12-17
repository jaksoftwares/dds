import type { Metadata } from "next";
import ButtonLink from "@/components/site/ButtonLink";
import Section from "@/components/site/Section";
import SectionHeader from "@/components/site/SectionHeader";
import { advisoryServices } from "@/content/advisory";

export const metadata: Metadata = {
  title: "Technology & Business Advisory",
  description: "Roadmaps, technology audits, process design, business strategy and team training, so every technology decision points the right way.",
  alternates: { canonical: "/advisory" },
};

export default function AdvisoryPage() {
  return (
    <>
      <Section tone="navy">
        <SectionHeader as="h1"
          tone="navy"
          eyebrow="Pillar 02"
          title="Clear direction for every technology decision."
          intro="We guide the decisions that shape how an organization operates, invests in technology and grows."
        />
        <div className="mt-8">
          <ButtonLink href="/contact?need=advisory#book">Book an advisory session</ButtonLink>
        </div>
      </Section>

      <Section tone="light">
        <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {advisoryServices.map((s) => (
            <li key={s.title} className="rounded-xl border border-dp-line bg-dp-white p-7">
              <h2 className="text-xl font-extrabold text-dp-navy">{s.title}</h2>
              <p className="mt-3 text-[15px] leading-relaxed text-dp-ink-3">{s.line}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section tone="navy">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-extrabold sm:text-3xl">Start with the decision in front of you.</h2>
            <p className="mt-2 text-lg text-dp-on-navy-2">Bring the question. We will help you choose the next step.</p>
          </div>
          <ButtonLink href="/contact?need=advisory#book">Book an advisory session</ButtonLink>
        </div>
      </Section>
    </>
  );
}
