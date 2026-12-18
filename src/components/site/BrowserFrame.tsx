import type { ReactNode } from "react";

// A window frame for real product screenshots. Decorative chrome only.
export default function BrowserFrame({
  children,
  tone = "light",
  className = "",
}: {
  children: ReactNode;
  tone?: "light" | "navy";
  className?: string;
}) {
  const bar = tone === "navy" ? "bg-[#14143a] border-dp-line-on-navy" : "bg-dp-offwhite border-dp-line";
  return (
    <div className={`overflow-hidden rounded-xl border shadow-[0_30px_60px_-30px_rgb(0_0_39/0.45)] ${bar} ${className}`}>
      <div className={`flex items-center gap-1.5 border-b px-4 py-3 ${bar}`} aria-hidden="true">
        <span className="h-2.5 w-2.5 rounded-full bg-[#ff6300]/80" />
        <span className="h-2.5 w-2.5 rounded-full bg-dp-line" />
        <span className="h-2.5 w-2.5 rounded-full bg-dp-line" />
      </div>
      {children}
    </div>
  );
}
