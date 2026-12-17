import type { ReactNode } from "react";

// Alternating surfaces (brief 4): navy for statements, off-white for explainers.
export default function Section({
  id,
  tone = "light",
  children,
  className = "",
  labelledBy,
}: {
  id?: string;
  tone?: "navy" | "light" | "white";
  children: ReactNode;
  className?: string;
  labelledBy?: string;
}) {
  const bg =
    tone === "navy"
      ? "bg-dp-navy text-dp-offwhite"
      : tone === "light"
        ? "bg-dp-offwhite text-dp-ink-2"
        : "bg-dp-white text-dp-ink-2";
  return (
    <section id={id} aria-labelledby={labelledBy} className={`${bg} ${className}`}>
      <div className="mx-auto w-full max-w-[1200px] px-5 py-16 sm:px-8 lg:py-24">{children}</div>
    </section>
  );
}
