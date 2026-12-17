import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import ButtonLink from "@/components/site/ButtonLink";
import Section from "@/components/site/Section";
import SectionHeader from "@/components/site/SectionHeader";
import { caseStudies } from "@/content/work";
import { clients } from "@/content/testimonials";

export const metadata: Metadata = {
  title: "Work",
  description: "Case studies from Dovepeak Technologies: ConnectMtaani, SmartTraffic AI, Dovepeak Institute and Tripatite Interiors.",
  alternates: { canonical: "/work" },
};

export default function WorkPage() {
  return (
    <>
      <Section tone="navy">
        <SectionHeader as="h1" tone="navy" eyebrow="Work" title="Systems in use." intro="A selection of the systems we have built and supported." />
      </Section>
      <Section tone="light">
        <ul className="grid gap-6 sm:grid-cols-2">
          {caseStudies.map((c) => (
            <li key={c.slug}>
              <Link href={`/work/${c.slug}`} className="group block overflow-hidden rounded-xl border border-dp-line bg-dp-white hover:border-dp-navy">
                <div className="relative aspect-[16/10] bg-dp-offwhite">
                  <Image src={c.image} alt={`${c.title} screenshot`} fill sizes="(min-width: 640px) 50vw, 100vw" className="object-cover object-top" />
                </div>
                <div className="p-6">
                  <p className="text-[13px] font-bold tracking-[2px] text-dp-orange-text uppercase">{c.tags.join(" · ")}</p>
                  <h2 className="mt-2 text-xl font-extrabold text-dp-navy">{c.title}</h2>
                  <p className="mt-2 text-[15px] text-dp-ink-3">{c.summary}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-10 text-[15px] text-dp-ink-3">
          <span className="font-bold text-dp-navy">Clients: </span>
          {clients.join(" · ")}
        </p>
      </Section>
      <Section tone="navy">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-2xl font-extrabold sm:text-3xl">Have a similar project?</h2>
          <ButtonLink href="/contact#book">Start a similar project</ButtonLink>
        </div>
      </Section>
    </>
  );
}
