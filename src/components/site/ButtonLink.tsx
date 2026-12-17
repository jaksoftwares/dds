import Link from "next/link";
import type { ReactNode } from "react";

type Variant = "primary" | "secondary" | "onNavy" | "outlineOnNavy";

const styles: Record<Variant, string> = {
  // Orange is reserved for primary actions (brief section 4).
  primary:
    "bg-dp-orange text-dp-navy hover:bg-[#e65700]",
  secondary:
    "border-2 border-dp-navy text-dp-navy hover:bg-dp-navy hover:text-dp-offwhite",
  onNavy:
    "bg-dp-orange text-dp-navy hover:bg-[#e65700]",
  outlineOnNavy:
    "border-2 border-dp-offwhite text-dp-offwhite hover:bg-dp-offwhite hover:text-dp-navy",
};

export default function ButtonLink({
  href,
  variant = "primary",
  children,
  className = "",
}: {
  href: string;
  variant?: Variant;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={`inline-flex min-h-11 items-center justify-center rounded-lg px-6 py-3 text-base font-bold transition-colors ${styles[variant]} ${className}`}
    >
      {children}
    </Link>
  );
}
