import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import ButtonLink from "@/components/site/ButtonLink";
import Section from "@/components/site/Section";
import SectionHeader from "@/components/site/SectionHeader";
import Reveal from "@/components/site/Reveal";
import BrowserFrame from "@/components/site/BrowserFrame";
import Marquee from "@/components/site/Marquee";
import ProductCarousel from "@/components/site/ProductCarousel";
import { SITE, whatsappUrl } from "@/content/site";
import { pillars } from "@/content/pillars";
import { systems } from "@/content/systems";
import { sectors } from "@/content/sectors";
import { caseStudies } from "@/content/work";
import { clients, testimonials } from "@/content/testimonials";
import { approachSteps } from "@/content/approach";
import { publishedProducts } from "@/content/products";
import { publishedPartners } from "@/content/partners";
import { getPublishedUpdates, updateTypeLabel } from "@/lib/updates";

export const metadata: Metadata = {
  title: "Digital systems and partnership for growth",
  description: SITE.description,
  alternates: { canonical: "/" },
};

// Routing: a visitor says who they are and gets one next step.
const routes = [
  {
    audience: "Founders",
    headline: "Have an idea? Take it from concept to business.",
    body: "We shape the idea, build the business and its systems, and stay on as it grows.",
    href: "/venture-partnership",
    cta: "Tell us your idea",
  },
  {
    audience: "Startups & SMEs",
    headline: "Systems that save time and support growth.",
    body: "The right system pays for itself. We build it, then we support it.",
    href: "/digital-systems",
    cta: "See the systems",
  },
  {
    audience: "Established companies",
    headline: "Efficient operations. Measurable results.",
    body: "Modernize, automate and connect the way your organization works.",
    href: "/advisory",
    cta: "Explore advisory",
  },
  {
    audience: "Institutions & NGOs",
    headline: "Technology that extends your mission.",
    body: "Reach, transparency and membership, for institutions, NGOs, faith-based and public sector organizations.",
    href: "/sectors",
    cta: "Find your sector",
  },
];

const [featuredTestimonial, ...otherTestimonials] = testimonials;
const heroProducts = publishedProducts();

// Reads published updates from the database, so the page renders per request.
export const dynamic = "force-dynamic";

export default async function HomePage() {
  const latestUpdates = (await getPublishedUpdates()).slice(0, 3);
  return (
    <>
      {/* Hero */}
      <Section tone="navy" className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.05]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #f8f8ff 1px, transparent 1px), linear-gradient(to bottom, #f8f8ff 1px, transparent 1px)",
            backgroundSize: "64px 64px",
          }}
        />
        <div className="relative grid gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div className="space-y-7">
            <p className="hero-rise text-[13px] font-bold tracking-[3px] text-dp-orange uppercase">
              Dovepeak Technologies
            </p>
            <h1
              className="hero-rise text-[40px] leading-[1.05] font-extrabold tracking-tight sm:text-[56px] lg:text-[64px]"
              style={{ ["--delay" as string]: "90ms" }}
            >
              Digital systems and partnership for growth.
            </h1>
            <p
              className="hero-rise max-w-2xl text-lg leading-relaxed text-dp-on-navy-2"
              style={{ ["--delay" as string]: "180ms" }}
            >
              Dovepeak Technologies engineers the digital systems organizations run on, and partners with them from
              first idea to established, growing enterprise.
            </p>
            <div
              className="hero-rise flex flex-col gap-3 sm:flex-row"
              style={{ ["--delay" as string]: "270ms" }}
            >
              <ButtonLink href="/contact#book">Book a free consultation</ButtonLink>
              <ButtonLink href="/work" variant="outlineOnNavy">See our work</ButtonLink>
            </div>
            <p
              className="hero-rise text-[15px] text-dp-on-navy-3"
              style={{ ["--delay" as string]: "360ms" }}
            >
              Looking for something specific?{" "}
              <Link href="/digital-systems" className="font-semibold text-dp-offwhite underline underline-offset-4 hover:text-dp-orange">
                Digital Systems
              </Link>
              {" · "}
              <Link href="/advisory" className="font-semibold text-dp-offwhite underline underline-offset-4 hover:text-dp-orange">
                Advisory
              </Link>
              {" · "}
              <Link href="/venture-partnership" className="font-semibold text-dp-offwhite underline underline-offset-4 hover:text-dp-orange">
                Venture Partnership
              </Link>
            </p>
          </div>

          <div className="hero-float">
            <ProductCarousel slides={heroProducts} />
          </div>
        </div>
      </Section>

      <Marquee
        items={sectors.map((s) => ({ label: s.name, href: `/sectors#${s.slug}` }))}
      />

      {/* Routing */}
      <Section>
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <SectionHeader
              eyebrow="Where do you start?"
              title="Tell us who you are. We will point you to the right first step."
            />
          </div>
          <ol className="divide-y divide-dp-line border-y border-dp-line">
            {routes.map((r, i) => (
              <li key={r.audience}>
                <Reveal delay={i * 80}>
                  <Link
                    href={r.href}
                    className="group grid gap-3 py-8 transition-colors md:grid-cols-[1fr_auto] md:items-center md:gap-10 md:px-2"
                  >
                    <div>
                      <p className="text-[13px] font-bold tracking-[2px] text-dp-orange-text uppercase">{r.audience}</p>
                      <h3 className="mt-2 text-xl leading-snug font-extrabold text-dp-navy sm:text-2xl">{r.headline}</h3>
                      <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-dp-ink-3">{r.body}</p>
                    </div>
                    <span className="inline-flex items-center gap-2 font-bold text-dp-navy transition-transform group-hover:translate-x-1 group-hover:text-dp-orange-text">
                      {r.cta}
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </Link>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      {/* Pillars */}
      <Section tone="light">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <SectionHeader
              eyebrow="What we do"
              title="Four pillars. One partner from the first idea to scale."
              intro="Each pillar stands on its own. Together they take an organization from strategy to systems to sustained growth."
            />
          </div>
          <ul>
            {pillars.map((p, i) => (
              <li key={p.slug} className="relative border-t border-dp-line py-8 first:border-t-0 first:pt-0">
                <Reveal delay={i * 90}>
                  <div className="grid gap-4 sm:grid-cols-[64px_1fr] sm:gap-6">
                    <span className="text-sm font-bold text-dp-orange-text tabular-nums">0{i + 1}</span>
                    <div>
                      <h3 className="text-xl font-extrabold text-dp-navy">{p.title}</h3>
                      <p className="mt-2 text-[15px] leading-relaxed text-dp-ink-3">{p.cardLine}</p>
                      <Link
                        href={p.href}
                        className="group mt-4 inline-flex items-center gap-2 font-bold text-dp-navy hover:text-dp-orange-text"
                      >
                        Explore {p.title}
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      {/* Systems index */}
      <Section tone="navy">
        <SectionHeader
          tone="navy"
          eyebrow="Digital systems"
          title="The systems organizations run on."
          intro="Eight categories, designed around how each organization works."
        />
        <ul className="mt-14 grid border-t border-dp-line-on-navy sm:grid-cols-2">
          {systems.map((s, i) => (
            <li key={s.id} className="border-b border-dp-line-on-navy">
              <Reveal delay={(i % 2) * 90}>
                <Link
                  href={`/digital-systems#${s.id}`}
                  className="group flex items-center justify-between gap-6 py-6 pr-2 sm:px-2"
                >
                  <span className="flex items-baseline gap-5">
                    <span className="text-sm font-bold text-dp-orange tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                    <span className="text-lg font-semibold text-dp-offwhite transition-colors group-hover:text-dp-orange">
                      {s.title}
                    </span>
                  </span>
                  <ArrowRight
                    className="h-5 w-5 shrink-0 text-dp-on-navy-3 transition-all group-hover:translate-x-1 group-hover:text-dp-orange"
                    aria-hidden="true"
                  />
                </Link>
              </Reveal>
            </li>
          ))}
        </ul>
      </Section>

      {/* Work */}
      <Section tone="white">
        <SectionHeader eyebrow="Recent work" title="Platforms, websites and systems we have built." />
        <ul className="mt-14 grid gap-x-8 gap-y-14 md:grid-cols-2">
          {caseStudies.map((c, i) => (
            <li key={c.slug}>
              <Reveal delay={(i % 2) * 120}>
                <Link href={`/work/${c.slug}`} className="group block">
                  <BrowserFrame>
                    <div className="relative aspect-[16/10] overflow-hidden bg-dp-offwhite">
                      <Image
                        src={c.image}
                        alt={`${c.title} screenshot`}
                        fill
                        sizes="(min-width: 768px) 50vw, 100vw"
                        className="object-cover object-top transition-transform duration-700 group-hover:scale-[1.03] motion-reduce:transform-none"
                      />
                    </div>
                  </BrowserFrame>
                  <div className="mt-6 flex flex-wrap items-baseline justify-between gap-3">
                    <h3 className="text-2xl font-extrabold text-dp-navy">{c.title}</h3>
                    <p className="text-[13px] font-bold tracking-[2px] text-dp-orange-text uppercase">{c.tags.join(" · ")}</p>
                  </div>
                  <p className="mt-2 text-[15px] leading-relaxed text-dp-ink-3">{c.summary}</p>
                  <span className="mt-3 inline-flex items-center gap-2 text-[15px] font-bold text-dp-navy group-hover:text-dp-orange-text">
                    View the case study <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </span>
                </Link>
              </Reveal>
            </li>
          ))}
        </ul>
        <Reveal>
          <p className="mt-16 border-t border-dp-line pt-8 text-[15px] leading-relaxed text-dp-ink-3">
            <span className="font-bold text-dp-navy">Clients include </span>
            {clients.join(", ")}.
          </p>
        </Reveal>
      </Section>

      {/* Sectors */}
      <Section>
        <SectionHeader
          eyebrow="Sectors"
          title="Fourteen sectors. Each one has its own way of working."
          intro="From entrepreneurs to public institutions, we build for the way each sector runs."
        />
        <ul className="mt-14 grid md:grid-cols-2 md:gap-x-16">
          {sectors.map((s, i) => (
            <li key={s.slug} className="border-b border-dp-line">
              <Reveal delay={(i % 2) * 60}>
                <Link href={`/sectors#${s.slug}`} className="group grid gap-1 py-5 sm:grid-cols-[13rem_1fr] sm:gap-6">
                  <span className="font-bold text-dp-navy group-hover:text-dp-orange-text">{s.name}</span>
                  <span className="text-[15px] text-dp-ink-3">{s.builds}</span>
                </Link>
              </Reveal>
            </li>
          ))}
        </ul>
      </Section>

      {/* Partners */}
      <Section tone="white">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <SectionHeader
              eyebrow="Partners"
              title="Organizations we build and grow with."
              intro="Churches, garages, schools, research labs and more. Partners stay with us after launch."
            />
          </div>
          <ul className="grid gap-px overflow-hidden rounded-xl border border-dp-line bg-dp-line sm:grid-cols-2">
            {publishedPartners().map((p, i) => (
              <li key={p.name} className="bg-dp-white">
                <Reveal delay={(i % 2) * 60}>
                  <div className="flex h-full min-h-24 items-center px-6 py-5">
                    <p className="font-bold text-dp-navy">{p.name}</p>
                    {p.note ? <p className="mt-1 text-[15px] text-dp-ink-3">{p.note}</p> : null}
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      {/* Testimonials */}
      <Section tone="light">
        <SectionHeader eyebrow="Client voices" title="What the people we work with say." />
        <Reveal className="mt-14">
          <figure className="max-w-4xl">
            <span aria-hidden="true" className="block font-extrabold leading-none text-dp-orange text-[88px]">
              &ldquo;
            </span>
            <blockquote className="-mt-4 text-2xl leading-snug font-bold text-dp-navy sm:text-[32px] sm:leading-snug">
              {featuredTestimonial.quote}
            </blockquote>
            <figcaption className="mt-6 text-[15px] text-dp-ink-3">
              <span className="font-bold text-dp-navy">{featuredTestimonial.name}</span>, {featuredTestimonial.organization}
            </figcaption>
          </figure>
        </Reveal>
        <ul className="mt-16 grid gap-10 md:grid-cols-3">
          {otherTestimonials.map((t, i) => (
            <li key={t.name} className="border-t-2 border-dp-navy pt-6">
              <Reveal delay={i * 100}>
                <blockquote className="text-[17px] leading-relaxed text-dp-ink-2">&ldquo;{t.quote}&rdquo;</blockquote>
                <p className="mt-4 text-[15px] text-dp-ink-3">
                  <span className="font-bold text-dp-navy">{t.name}</span>, {t.organization}
                </p>
              </Reveal>
            </li>
          ))}
        </ul>
      </Section>

      {/* How we work */}
      <Section tone="navy">
        <SectionHeader tone="navy" eyebrow="How we work" title="From discovery to growth, in five steps." />
        <ol className="mt-16 grid gap-10 sm:grid-cols-2 lg:grid-cols-5 lg:gap-6">
          {approachSteps.map((s, i) => (
            <li key={s.name} className="relative">
              <Reveal delay={i * 120}>
                <div className="relative pt-8">
                  <span
                    aria-hidden="true"
                    className="draw-line absolute top-0 left-0 h-[2px] w-full bg-dp-orange"
                    style={{ ["--delay" as string]: `${i * 160}ms` }}
                  />
                  <span className="text-sm font-bold text-dp-orange tabular-nums">0{i + 1}</span>
                  <h3 className="mt-3 text-xl font-extrabold text-dp-offwhite">{s.name}</h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-dp-on-navy-3">{s.line}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
        <div className="mt-14">
          <Link href="/approach" className="inline-flex items-center gap-2 font-bold text-dp-orange underline underline-offset-4">
            See how we work in detail <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </Section>

      {/* Venture call-out */}
      <Section tone="white">
        <Reveal>
          <div className="grid gap-8 md:grid-cols-[1fr_auto] md:items-end">
            <div className="max-w-2xl space-y-4">
              <h2 className="text-3xl font-extrabold tracking-tight text-dp-navy sm:text-[40px] sm:leading-tight">
                Have an idea that needs to become a business?
              </h2>
              <p className="text-lg leading-relaxed text-dp-ink-3">
                We take founders from concept to established enterprise, and stay on as partners while the business grows.
              </p>
            </div>
            <ButtonLink href="/venture-partnership" variant="secondary">
              Venture Partnership
            </ButtonLink>
          </div>
        </Reveal>
      </Section>

      {/* Updates: shown once there is published content */}
      {latestUpdates.length > 0 ? (
        <Section>
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeader eyebrow="Updates" title="Articles, news and events." />
            <Link href="/updates" className="inline-flex items-center gap-2 font-bold text-dp-navy hover:text-dp-orange-text">
              All updates <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <ul className="mt-14 grid gap-8 md:grid-cols-3">
            {latestUpdates.map((u, i) => (
              <li key={u.slug}>
                <Reveal delay={i * 90}>
                  <Link href={`/updates/${u.slug}`} className="group block border-t-2 border-dp-navy pt-6">
                    <p className="text-[13px] font-bold tracking-[2px] text-dp-orange-text uppercase">
                      {updateTypeLabel(u.type)}
                    </p>
                    <h3 className="mt-3 text-xl leading-snug font-extrabold text-dp-navy group-hover:text-dp-orange-text">{u.title}</h3>
                    <p className="mt-3 text-[15px] leading-relaxed text-dp-ink-3">{u.summary}</p>
                  </Link>
                </Reveal>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      {/* Final CTA */}
      <Section tone="navy">
        <Reveal>
          <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
            <div className="max-w-3xl space-y-6">
              <h2 className="text-[32px] leading-tight font-extrabold tracking-tight sm:text-[44px]">
                Tell us what you are working on.
              </h2>
              <p className="text-lg text-dp-on-navy-2">
                Book a free consultation. Bring an idea, a system that needs rebuilding, or a business ready to scale.
              </p>
            </div>
            <div className="flex flex-col gap-3">
              <ButtonLink href="/contact#book">Book a free consultation</ButtonLink>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                <a
                  href={whatsappUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center justify-center rounded-lg border-2 border-dp-offwhite px-6 py-3 font-bold text-dp-offwhite hover:bg-dp-offwhite hover:text-dp-navy"
                >
                  WhatsApp us
                </a>
                <a
                  href="tel:+254115749711"
                  className="inline-flex min-h-11 items-center justify-center rounded-lg border-2 border-dp-offwhite px-6 py-3 font-bold text-dp-offwhite hover:bg-dp-offwhite hover:text-dp-navy"
                >
                  Call {SITE.phoneDisplay}
                </a>
              </div>
            </div>
          </div>
        </Reveal>
      </Section>
    </>
  );
}
