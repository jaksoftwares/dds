import type { Metadata } from "next";
import { Open_Sans } from "next/font/google";
import { FaWhatsapp } from "react-icons/fa";

import { Footer, Header } from "@/components";
import ContactUsDialog from "@/components/home/ContactUsDialog";
import { ContactUsDialogProvider } from "@/context/useContactUsModal";
import LayoutVisibilityController from "@/components/core/LayoutVisibilityController";
import MainPaddingController from "@/components/core/MainPaddingController";
import NextTopLoader from "nextjs-toploader";
import { SITE, whatsappUrl } from "@/content/site";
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

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={openSans.variable}>
      <body className="antialiased">
        <NextTopLoader color="#FF6300" showSpinner={false} />
        <ContactUsDialogProvider>
          <ContactUsDialog />

          {/* Public site chrome: hidden on /admin via LayoutVisibilityController */}
          <LayoutVisibilityController>
            <Header />
          </LayoutVisibilityController>

          <MainPaddingController>{children}</MainPaddingController>

          <LayoutVisibilityController>
            <Footer />

            {/* Floating WhatsApp button on every public page (brief section 5) */}
            <a
              href={whatsappUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="fixed right-6 bottom-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#2F821A] text-white shadow-lg transition-colors hover:bg-[#256d15]"
              aria-label="WhatsApp Dovepeak Technologies"
            >
              <FaWhatsapp className="text-2xl" aria-hidden="true" />
            </a>
          </LayoutVisibilityController>
        </ContactUsDialogProvider>
      </body>
    </html>
  );
}
