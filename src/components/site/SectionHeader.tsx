import type { ReactNode } from "react";

export default function SectionHeader({
  eyebrow,
  title,
  intro,
  tone = "light",
  headingId,
  align = "left",
  as: Heading = "h2",
}: {
  eyebrow?: string;
  title: string;
  intro?: ReactNode;
  tone?: "navy" | "light" | "white";
  headingId?: string;
  align?: "left" | "center";
  /** Use "h1" for the opening heading of a page. Sections use the default h2. */
  as?: "h1" | "h2";
}) {
  const onNavy = tone === "navy";
  return (
    <div className={`max-w-3xl space-y-4 ${align === "center" ? "mx-auto text-center" : ""}`}>
      {eyebrow ? (
        <p
          className={`text-[13px] font-bold tracking-[3px] uppercase ${onNavy ? "text-dp-orange" : "text-dp-orange-text"}`}
        >
          {eyebrow}
        </p>
      ) : null}
      <Heading
        id={headingId}
        className={`text-[30px] leading-tight font-extrabold tracking-tight sm:text-[40px] ${onNavy ? "text-dp-offwhite" : "text-dp-navy"}`}
      >
        {title}
      </Heading>
      {intro ? (
        <div className={`text-base leading-relaxed sm:text-lg ${onNavy ? "text-dp-on-navy-2" : "text-dp-ink-3"}`}>
          {intro}
        </div>
      ) : null}
    </div>
  );
}
