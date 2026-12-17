import type { Metadata } from "next";
import { Open_Sans } from "next/font/google";
import { SITE } from "@/content/site";
import "./globals.css";

// Brand typeface: Open Sans only (brief section 4). Self-hosted at build time.
const openSans = Open_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "600", "700", "800"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(`https://${SITE.domain}`),
  title: {
    default: `${SITE.name} | Digital systems and partnership for growth`,
    template: `%s | ${SITE.name}`,
  },
  description: SITE.description,
  icons: {
    icon: "/brand/logos/favicon-32.png",
    apple: "/brand/logos/favicon-512.png",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={openSans.variable}>
      <body className="antialiased">{children}</body>
    </html>
  );
}
