import type { Metadata } from "next";
import Image from "next/image";
import ButtonLink from "@/components/site/ButtonLink";
import Section from "@/components/site/Section";
import SectionHeader from "@/components/site/SectionHeader";
import { whyDovepeak } from "@/content/approach";
import { getPublishedTeam } from "@/lib/team";

// Reads the team from the database, so it must render per request.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About",
  description:
    "Dovepeak Technologies is a technology company in Nairobi, Kenya, building digital systems and partnering with organizations through every stage of growth.",
  alternates: { canonical: "/about" },
};

const values = [
  { name: "Partnership", line: "We grow with our clients." },
  { name: "Excellence", line: "Quality in every build." },
  { name: "Integrity", line: "Honest advice, clear terms." },
  { name: "Innovation", line: "Modern tools, real problems." },
  { name: "Sustainability", line: "Systems built to last." },
];

const numbers = [
  { value: "10+", label: "Client organizations served" },
  { value: "30+", label: "Projects and solutions" },
  { value: "14", label: "Sectors served" },
  { value: "4", label: "Integrated service pillars" },
];

export default async function AboutPage() {
  const team = await getPublishedTeam();
  return (
    <>
      <Section tone="navy">
        <SectionHeader as="h1" tone="navy" eyebrow="About Dovepeak Technologies" title="A technology partner for the digital era." />
        <div className="mt-8 max-w-3xl space-y-4 text-lg leading-relaxed text-dp-on-navy-2">
          <p>
            Dovepeak Technologies is a technology company based in Nairobi, Kenya, serving clients locally and globally.
            We engineer digital systems, advise on technology and business strategy, and partner with organizations
            through every stage of growth.
          </p>
          <p>
            Our work connects technology to measurable outcomes: efficient operations, sustainable growth and a lasting
            competitive position.
          </p>
        </div>
      </Section>

      <Section tone="white" className="border-b border-dp-line">
        <dl className="grid grid-cols-2 gap-8 lg:grid-cols-4">
          {numbers.map((n) => (
            <div key={n.label}>
              <dd className="text-[40px] font-extrabold text-dp-orange-text">{n.value}</dd>
              <dt className="mt-1 text-[15px] text-dp-ink-3">{n.label}</dt>
            </div>
          ))}
        </dl>
      </Section>

      <Section tone="light">
        <div className="grid gap-10 md:grid-cols-2">
          <div className="rounded-xl border border-dp-line bg-dp-white p-8">
            <h2 className="text-sm font-bold tracking-[2px] text-dp-orange-text uppercase">Mission</h2>
            <p className="mt-3 text-xl leading-relaxed text-dp-navy">
              To build digital systems, and give the guidance, that help organizations operate efficiently, grow
              sustainably and lead in the digital economy.
            </p>
          </div>
          <div className="rounded-xl border border-dp-line bg-dp-white p-8">
            <h2 className="text-sm font-bold tracking-[2px] text-dp-orange-text uppercase">Vision</h2>
            <p className="mt-3 text-xl leading-relaxed text-dp-navy">
              To be the premier technology partner for organizations building and growing in the digital era, in Kenya,
              across Africa and beyond.
            </p>
          </div>
        </div>
      </Section>

      <Section tone="white">
        <SectionHeader eyebrow="Our values" title="What we stand for." />
        <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {values.map((v) => (
            <li key={v.name} className="rounded-xl border border-dp-line p-6">
              <h3 className="text-lg font-bold text-dp-navy">{v.name}</h3>
              <p className="mt-2 text-[15px] text-dp-ink-3">{v.line}</p>
            </li>
          ))}
        </ul>
      </Section>

      {team.length > 0 ? (
        <Section tone="light">
          <SectionHeader eyebrow="Leadership" title={team.length === 1 ? "Our founder." : "Our team."} />
          <ul className="mt-12 grid gap-6 md:grid-cols-2">
            {team.map((m) => (
              <li key={m.id} className="flex flex-col gap-6 rounded-xl border border-dp-line bg-dp-white p-8 sm:flex-row sm:items-start">
                <div className="relative flex h-32 w-32 shrink-0 items-center justify-center overflow-hidden rounded-full bg-dp-offwhite text-3xl font-extrabold text-dp-navy">
                  {m.photoPath ? (
                    <Image src={m.photoPath} alt={m.name} fill sizes="128px" className="object-cover" unoptimized />
                  ) : (
                    <span aria-hidden="true">{m.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}</span>
                  )}
                </div>
                <div>
                  <h3 className="text-2xl font-extrabold text-dp-navy">{m.name}</h3>
                  <p className="mt-1 font-bold text-dp-orange-text">{m.role}</p>
                  {m.bio ? <p className="mt-3 text-[15px] text-dp-ink-3">{m.bio}</p> : null}
                </div>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      <Section tone="white">
        <SectionHeader eyebrow="Why Dovepeak" title="Business-first technology, built to last." />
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
          <h2 className="text-2xl font-extrabold sm:text-3xl">Ready to grow in the digital era?</h2>
          <ButtonLink href="/contact#book">Book a free consultation</ButtonLink>
        </div>
      </Section>
    </>
  );
}
