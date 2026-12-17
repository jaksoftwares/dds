import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import ButtonLink from "@/components/site/ButtonLink";
import Section from "@/components/site/Section";
import { caseStudies, getCaseStudy } from "@/content/work";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return caseStudies.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const study = getCaseStudy(slug);
  if (!study) return { title: "Case study not found" };
  return {
    title: study.title,
    description: study.summary,
    alternates: { canonical: `/work/${study.slug}` },
  };
}

export default async function CaseStudyPage({ params }: Props) {
  const { slug } = await params;
  const study = getCaseStudy(slug);
  if (!study) notFound();

  return (
    <>
      <Section tone="navy">
        <p className="text-[13px] font-bold tracking-[3px] text-dp-orange uppercase">{study.tags.join(" · ")}</p>
        <h1 className="mt-3 text-[40px] leading-tight font-extrabold tracking-tight sm:text-[56px]">{study.title}</h1>
        <p className="mt-5 max-w-2xl text-lg text-dp-on-navy-2">{study.summary}</p>
      </Section>

      <Section tone="light">
        <div className="relative aspect-[16/10] overflow-hidden rounded-xl border border-dp-line bg-dp-white">
          <Image src={study.image} alt={`${study.title} screenshot`} fill sizes="(min-width: 1200px) 1100px, 100vw" className="object-cover object-top" priority />
        </div>
        <div className="mt-10 max-w-3xl space-y-4 text-lg text-dp-ink-3">
          <p>
            {study.title} is one of the systems Dovepeak Technologies has built.
          </p>
          <p className="text-[15px] italic">
            The full challenge, build details and results for this project will be published once the client has confirmed them.
          </p>
        </div>
        <div className="mt-10">
          <ButtonLink href="/contact#book">Start a similar project</ButtonLink>
        </div>
      </Section>
    </>
  );
}
