import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Section from "@/components/site/Section";
import SectionHeader from "@/components/site/SectionHeader";
import Reveal from "@/components/site/Reveal";
import {
  formatUpdateDate,
  getPublishedUpdates,
  isUpdateType,
  updateTypeLabel,
  updateTypes,
} from "@/lib/updates";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Updates",
  description: "Articles, news and events from Dovepeak Technologies.",
  alternates: { canonical: "/updates" },
};

export default async function UpdatesPage({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const { type } = await searchParams;
  const active = isUpdateType(type) ? type : undefined;
  const items = await getPublishedUpdates(active);

  return (
    <Section>
      <SectionHeader
        as="h1"
        eyebrow="Updates"
        title="Articles, news and events."
        intro="What we are building, what we are writing about, and where you can meet us."
      />

      <nav aria-label="Filter updates" className="mt-10 flex flex-wrap gap-2">
        <Link
          href="/updates"
          aria-current={!active ? "page" : undefined}
          className={`inline-flex min-h-11 items-center rounded-full border px-4 text-[15px] font-semibold ${!active ? "border-dp-navy bg-dp-navy text-dp-offwhite" : "border-dp-line text-dp-navy hover:border-dp-navy"}`}
        >
          All
        </Link>
        {updateTypes.map((t) => (
          <Link
            key={t.value}
            href={`/updates?type=${t.value}`}
            aria-current={active === t.value ? "page" : undefined}
            className={`inline-flex min-h-11 items-center rounded-full border px-4 text-[15px] font-semibold ${active === t.value ? "border-dp-navy bg-dp-navy text-dp-offwhite" : "border-dp-line text-dp-navy hover:border-dp-navy"}`}
          >
            {t.label}
          </Link>
        ))}
      </nav>

      {items.length === 0 ? (
        <p className="mt-16 max-w-xl border-t border-dp-line pt-8 text-lg text-dp-ink-3">
          Nothing here yet. Check back soon, or{" "}
          <Link href="/contact" className="font-bold text-dp-navy underline underline-offset-4">
            contact us
          </Link>{" "}
          to hear about what we are doing.
        </p>
      ) : (
        <ul className="mt-14 divide-y divide-dp-line border-y border-dp-line">
          {items.map((u, i) => (
            <li key={u.slug}>
              <Reveal delay={i * 60}>
                <Link href={`/updates/${u.slug}`} className="group grid gap-3 py-8 md:grid-cols-[200px_1fr_auto] md:items-baseline md:gap-8">
                  <p className="text-[13px] font-bold tracking-[2px] text-dp-orange-text uppercase">
                    {updateTypeLabel(u.type)} · {formatUpdateDate(u.publishedOn)}
                  </p>
                  <div>
                    <h2 className="text-xl font-extrabold text-dp-navy group-hover:text-dp-orange-text">{u.title}</h2>
                    <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-dp-ink-3">{u.summary}</p>
                  </div>
                  <span className="inline-flex items-center gap-2 font-bold text-dp-navy group-hover:text-dp-orange-text">
                    Read <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </span>
                </Link>
              </Reveal>
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}
