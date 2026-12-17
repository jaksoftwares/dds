import type { Metadata } from "next";
import ButtonLink from "@/components/site/ButtonLink";
import Section from "@/components/site/Section";
import SectionHeader from "@/components/site/SectionHeader";
import { approachSteps, whyDovepeak } from "@/content/approach";

export const metadata: Metadata = {
  title: "How We Work",
  description: "Our five-stage method, from discovery to growth, and why organizations choose Dovepeak Technologies.",
  alternates: { canonical: "/approach" },
};

export default function ApproachPage() {
  return (
    <>
      <Section tone="navy">
        <SectionHeader as="h1" tone="navy" eyebrow="How we work" title="A proven method, from discovery to growth." />
      </Section>
      <Section tone="light">
        <ol className="grid gap-5 lg:grid-cols-5">
          {approachSteps.map((s, i) => (
            <li key={s.name} className="rounded-xl border border-dp-line bg-dp-white p-6">
              <p className="text-sm font-bold text-dp-orange-text">0{i + 1}</p>
              <h2 className="mt-2 text-xl font-extrabold text-dp-navy">{s.name}</h2>
              <p className="mt-3 text-[15px] leading-relaxed text-dp-ink-3">{s.line}</p>
            </li>
          ))}
        </ol>
      </Section>
      <Section tone="white">
        <SectionHeader eyebrow="Why Dovepeak" title="Why organizations choose us." />
        <ul className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {whyDovepeak.map((w) => (
            <li key={w.title} className="border-l-4 border-dp-navy pl-5">
              <h3 className="text-lg font-bold text-dp-navy">{w.title}</h3>
              <p className="mt-2 text-[15px] text-dp-ink-3">{w.line}</p>
            </li>
          ))}
        </ul>
      </Section>
      <Section tone="navy">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-2xl font-extrabold sm:text-3xl">Start with a free consultation.</h2>
          <ButtonLink href="/contact#book">Book a free consultation</ButtonLink>
        </div>
      </Section>
    </>
  );
}
