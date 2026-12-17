import type { Metadata } from "next";
import ButtonLink from "@/components/site/ButtonLink";
import Section from "@/components/site/Section";
import SectionHeader from "@/components/site/SectionHeader";
import { systems, includedWithEverySystem } from "@/content/systems";
import JsonLd from "@/components/site/JsonLd";
import { digitalSystemsSchema } from "@/lib/schema-org";

export const metadata: Metadata = {
  title: "Digital Systems",
  description:
    "Websites, applications, business management, sector systems, platforms, payments and integrations, automation and AI, and cloud and support. Designed around how your organization works.",
  alternates: { canonical: "/digital-systems" },
};

export default function DigitalSystemsPage() {
  return (
    <>
      <JsonLd data={digitalSystemsSchema()} />
      <Section tone="navy">
        <SectionHeader as="h1"
          tone="navy"
          eyebrow="Pillar 01"
          title="The systems organizations run on."
          intro="We design, engineer, deploy and maintain the systems organizations run on, designed around how each organization works, engineered to scale, and supported for the long term."
          headingId="page-title"
        />
        <div className="mt-8">
          <ButtonLink href="/contact#book">Book a free consultation</ButtonLink>
        </div>
      </Section>

      <Section tone="light">
        <ol className="grid gap-6 md:grid-cols-2">
          {systems.map((s, i) => (
            <li key={s.id} id={s.id} className="scroll-mt-28 rounded-xl border border-dp-line bg-dp-white p-7">
              <p className="text-sm font-bold text-dp-orange-text">{String(i + 1).padStart(2, "0")}</p>
              <h2 className="mt-2 text-2xl font-extrabold text-dp-navy">{s.title}</h2>
              <ul className="mt-4 space-y-2 text-[15px] text-dp-ink-2">
                {s.covers.map((c) => (
                  <li key={c} className="flex gap-3">
                    <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-dp-navy" />
                    {c}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </Section>

      <Section tone="navy">
        <SectionHeader tone="navy" eyebrow="Included with every system" title="Every system comes with the work around it." />
        <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {includedWithEverySystem.map((item) => (
            <li key={item} className="rounded-lg border border-dp-line-on-navy px-4 py-4 text-[15px] font-semibold">
              {item}
            </li>
          ))}
        </ul>
      </Section>

      <Section tone="light">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-extrabold text-dp-navy sm:text-3xl">Not sure which system you need?</h2>
            <p className="mt-2 text-lg text-dp-ink-3">Start with a free consultation. We will tell you what is worth building first.</p>
          </div>
          <ButtonLink href="/contact?need=digital_systems#book">Book a free consultation</ButtonLink>
        </div>
      </Section>
    </>
  );
}
