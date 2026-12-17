import type { Metadata } from "next";

// Staff area: never indexed, never linked from the public site.
export const metadata: Metadata = {
  title: "Staff sign-in | Dovepeak Technologies",
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-[#F8F8FF] text-[#2A2A45]">{children}</div>;
}
