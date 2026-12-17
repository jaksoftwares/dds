import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Briefcase, Building2, GraduationCap, Rocket } from "lucide-react";
import ButtonLink from "@/components/site/ButtonLink";
import Section from "@/components/site/Section";
import SectionHeader from "@/components/site/SectionHeader";
import { SITE, whatsappUrl } from "@/content/site";
import { pillars } from "@/content/pillars";
import { systems } from "@/content/systems";
import { sectors } from "@/content/sectors";
import { caseStudies } from "@/content/work";
import { clients, testimonials } from "@/content/testimonials";
import { approachSteps } from "@/content/approach";

export const metadata: Metadata = {
  title: "Digital systems and partnership for growth",
  description: SITE.description,
  alternates: { canonical: "/" },
};

// Routing cards (plan 3.2): a visitor says who they are and gets one next step.
const routes = [
  {
    icon: Rocket,
    headline: "Have an idea? Take it from concept to business.",
    body: "For founders with a vision. We shape the idea, build the business and its systems, and stay on as it grows.",
    href: "/venture-partnership",
    cta: "Tell us your idea",
  },
  {
    icon: Briefcase,
    headline: "Systems that save time and support growth.",
    body: "For startups and SMEs. The right system pays for itself, and we build and support it.",
    href: "/digital-systems",
    cta: "See the systems",
  },
  {
    icon: Building2,
    headline: "Efficient operations. Measurable results.",
    body: "For established companies. Modernize, automate and connect the way your organization works.",
    href: "/advisory",
    cta: "Explore advisory",
  },
  {
    icon: GraduationCap,
    headline: "Technology that extends your mission.",
    body: "For institutions, NGOs, faith-based and public sector organizations. Reach, transparency and membership.",
    href: "/sectors",
    cta: "Find your sector",
  },
];

const numbers = [
  { value: "10+", label: "Client organizations served" },
  { value: "30+", label: "Projects and solutions" },
  { value: "14", label: "Sectors served" },
  { value: "4", label: "Integrated service pillars" },
];

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <Section tone="navy" className="relative overflow-hidden">
        <div className="max-w-3xl space-y-7">
          <p className="text-[13px] font-bold tracking-[3px] text-dp-orange uppercase">Dovepeak Technologies</p>
          <h1 className="text-[40px] leading-[1.05] font-extrabold tracking-tight sm:text-[56px] lg:text-[64px]">
            Digital systems and partnership for growth.
          </h1>
          <p className="max-w-2xl text-lg leading-relaxed text-dp-on-navy-2">
            Dovepeak Technologies engineers the digital systems organizations run on, and partners with them from
            first idea to established, growing enterprise.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/contact#book">Book a free consultation</ButtonLink>
            <ButtonLink href="/work" variant="outlineOnNavy">See our work</ButtonLink>
          </div>
        </div>
      </Section>

      {/* Routing: who are you? */}
      <Section>
        <SectionHeader
          eyebrow="Where do you start?"
          title="Tell us where you are. We will point you to the right next step."
        />
        <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {routes.map((r) => (
            <li key={r.headline} className="flex flex-col rounded-xl border border-dp-line bg-dp-white p-6">
              <r.icon className="h-7 w-7 text-dp-navy" aria-hidden="true" />
              <h3 className="mt-5 text-lg leading-snug font-bold text-dp-navy">{r.headline}</h3>
              <p className="mt-3 flex-1 text-[15px] leading-relaxed text-dp-ink-3">{r.body}</p>
              <Link href={r.href} className="mt-5 inline-flex items-center gap-2 font-bold text-dp-navy hover:text-dp-orange-text">
                {r.cta} <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      {/* Numbers */}
      <Section tone="white" className="border-y border-dp-line">
        <dl className="grid grid-cols-2 gap-8 lg:grid-cols-4">
          {numbers.map((n) => (
            <div key={n.label} className="text-center lg:text-left">
              <dt className="order-2 mt-2 text-[15px] text-dp-ink-3">{n.label}</dt>
              <dd className="text-[40px] font-extrabold text-dp-orange-text">{n.value}</dd>
            </div>
          ))}
        </dl>
      </Section>

      {/* Four pillars */}
      <Section>
        <SectionHeader
          eyebrow="What we do"
          title="Four integrated pillars. One growth partner."
          intro="Each pillar stands on its own. Together they take an organization from strategy to systems to sustained growth."
        />
        <ul className="mt-12 grid gap-5 md:grid-cols-2">
          {pillars.map((p) => (
            <li key={p.slug}>
              <Link href={p.href} className="group block h-full rounded-xl border border-dp-line bg-dp-white p-7 hover:border-dp-navy">
                <h3 className="text-xl font-extrabold text-dp-navy">{p.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-dp-ink-3">{p.cardLine}</p>
                <span className="mt-5 inline-flex items-center gap-2 font-bold text-dp-navy group-hover:text-dp-orange-text">
                  Explore {p.title} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      {/* Eight systems */}
      <Section tone="navy">
        <SectionHeader
          tone="navy"
          eyebrow="Digital systems"
          title="The systems organizations run on."
          intro="Eight categories, designed around how each organization works."
        />
        <ul className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {systems.map((s) => (
            <li key={s.id}>
              <Link
                href={`/digital-systems#${s.id}`}
                className="flex h-full min-h-20 items-center rounded-lg border border-dp-line-on-navy px-5 py-4 text-[15px] font-semibold text-dp-offwhite hover:bg-dp-offwhite hover:text-dp-navy"
              >
                {s.title}
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      {/* Sectors */}
      <Section>
        <SectionHeader
          eyebrow="Sectors"
          title="Built for every sector of the economy."
          intro="Entrepreneurs, startups, SMEs, enterprises, institutions, NGOs and the public sector."
        />
        <ul className="mt-12 flex flex-wrap gap-2.5">
          {sectors.map((s) => (
            <li key={s.slug}>
              <Link href={`/sectors#${s.slug}`} className="inline-flex min-h-11 items-center rounded-full border border-dp-line bg-dp-white px-4 text-[15px] font-semibold text-dp-navy hover:border-dp-navy">
                {s.name}
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      {/* Case studies */}
      <Section tone="white">
        <SectionHeader eyebrow="Selected work" title="Trusted by organizations that are growing." />
        <ul className="mt-12 grid gap-6 sm:grid-cols-2">
          {caseStudies.map((c) => (
            <li key={c.slug}>
              <Link href={`/work/${c.slug}`} className="group block overflow-hidden rounded-xl border border-dp-line bg-dp-white hover:border-dp-navy">
                <div className="relative aspect-[16/10] bg-dp-offwhite">
                  <Image src={c.image} alt={`${c.title} screenshot`} fill sizes="(min-width: 640px) 50vw, 100vw" className="object-cover object-top" />
                </div>
                <div className="p-6">
                  <p className="text-[13px] font-bold tracking-[2px] text-dp-orange-text uppercase">{c.tags.join(" · ")}</p>
                  <h3 className="mt-2 text-xl font-extrabold text-dp-navy">{c.title}</h3>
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

      {/* Testimonials */}
      <Section>
        <SectionHeader eyebrow="What clients say" title="In their words." />
        <ul className="mt-12 grid gap-6 md:grid-cols-2">
          {testimonials.map((t) => (
            <li key={t.name} className="rounded-xl border border-dp-line bg-dp-white p-7">
              <blockquote className="text-lg leading-relaxed text-dp-navy">&ldquo;{t.quote}&rdquo;</blockquote>
              <p className="mt-5 text-[15px] text-dp-ink-3">
                <span className="font-bold text-dp-navy">{t.name}</span>, {t.organization}
              </p>
            </li>
          ))}
        </ul>
      </Section>

      {/* How we work */}
      <Section tone="navy">
        <SectionHeader tone="navy" eyebrow="How we work" title="A proven method, from discovery to growth." />
        <ol className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {approachSteps.map((s, i) => (
            <li key={s.name} className="rounded-xl border border-dp-line-on-navy p-5">
              <span className="text-sm font-bold text-dp-orange">0{i + 1}</span>
              <h3 className="mt-2 text-lg font-bold">{s.name}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-dp-on-navy-3">{s.line}</p>
            </li>
          ))}
        </ol>
        <div className="mt-10">
          <Link href="/approach" className="font-bold text-dp-orange underline">See how we work in detail</Link>
        </div>
      </Section>

      {/* Founder call-out */}
      <Section tone="light">
        <div className="flex flex-col gap-6 rounded-xl border border-dp-line bg-dp-white p-8 sm:flex-row sm:items-center sm:justify-between sm:p-10">
          <div className="max-w-2xl space-y-3">
            <h2 className="text-2xl font-extrabold text-dp-navy sm:text-3xl">Have an idea?</h2>
            <p className="text-lg text-dp-ink-3">We take founders from concept to established enterprise.</p>
          </div>
          <ButtonLink href="/venture-partnership" variant="secondary">Venture Partnership</ButtonLink>
        </div>
      </Section>

      {/* Final CTA */}
      <Section tone="navy">
        <div className="max-w-3xl space-y-6">
          <h2 className="text-[32px] font-extrabold tracking-tight sm:text-[40px]">Ready to grow in the digital era?</h2>
          <p className="text-lg text-dp-on-navy-2">
            Book a free consultation. Bring an idea, a system that needs rebuilding, or a business ready to scale.
          </p>
          <div className="flex flex-col gap-3 pt-2 sm:flex-row">
            <ButtonLink href="/contact#book">Book a free consultation</ButtonLink>
            <a
              href={whatsappUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center justify-center rounded-lg border-2 border-dp-offwhite px-6 py-3 font-bold text-dp-offwhite hover:bg-dp-offwhite hover:text-dp-navy"
            >
              WhatsApp us
            </a>
            <a
              href={`tel:+254115749711`}
              className="inline-flex min-h-11 items-center justify-center rounded-lg border-2 border-dp-offwhite px-6 py-3 font-bold text-dp-offwhite hover:bg-dp-offwhite hover:text-dp-navy"
            >
              Call {SITE.phoneDisplay}
            </a>
          </div>
        </div>
      </Section>
    </>
  );
}
