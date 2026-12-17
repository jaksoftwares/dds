import type { ReactNode } from "react";

export default function SectionHeader({
  eyebrow,
  title,
  intro,
  tone = "light",
  headingId,
  align = "left",
}: {
  eyebrow?: string;
  title: string;
  intro?: ReactNode;
  tone?: "navy" | "light" | "white";
  headingId?: string;
  align?: "left" | "center";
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
      <h2
        id={headingId}
        className={`text-[30px] leading-tight font-extrabold tracking-tight sm:text-[40px] ${onNavy ? "text-dp-offwhite" : "text-dp-navy"}`}
      >
        {title}
      </h2>
      {intro ? (
        <div className={`text-base leading-relaxed sm:text-lg ${onNavy ? "text-dp-on-navy-2" : "text-dp-ink-3"}`}>
          {intro}
        </div>
      ) : null}
    </div>
  );
}
