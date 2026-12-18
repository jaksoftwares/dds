import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import Section from "@/components/site/Section";
import {
  bodyParagraphs,
  formatUpdateDate,
  getPublishedUpdate,
  updateTypeLabel,
} from "@/lib/updates";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const item = await getPublishedUpdate(slug);
  if (!item) return { title: "Update not found" };
  return {
    title: item.title,
    description: item.summary,
    alternates: { canonical: `/updates/${item.slug}` },
  };
}

export default async function UpdatePage({ params }: Props) {
  const { slug } = await params;
  const item = await getPublishedUpdate(slug);
  if (!item) notFound();

  return (
    <Section>
      <article className="mx-auto max-w-3xl">
        <Link href="/updates" className="inline-flex items-center gap-2 font-bold text-dp-navy hover:text-dp-orange-text">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All updates
        </Link>
        <p className="mt-10 text-[13px] font-bold tracking-[2px] text-dp-orange-text uppercase">
          {updateTypeLabel(item.type)} · {formatUpdateDate(item.publishedOn)}
        </p>
        <h1 className="mt-3 text-[32px] leading-tight font-extrabold tracking-tight text-dp-navy sm:text-[44px]">
          {item.title}
        </h1>
        <p className="mt-6 border-l-4 border-dp-orange pl-5 text-lg leading-relaxed text-dp-ink-3">{item.summary}</p>
        <div className="mt-10 space-y-6 text-[17px] leading-relaxed text-dp-ink-2">
          {bodyParagraphs(item.body).map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))}
        </div>
      </article>
    </Section>
  );
}
