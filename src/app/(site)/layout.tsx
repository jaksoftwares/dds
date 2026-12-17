import Header from "@/components/site/Header";
import Footer from "@/components/site/Footer";
import { SITE, whatsappUrl } from "@/content/site";
import WhatsAppIcon from "@/components/site/WhatsAppIcon";
import CookieNotice from "@/components/site/CookieNotice";
import Analytics from "@/components/site/Analytics";
import JsonLd from "@/components/site/JsonLd";
import { organizationSchema } from "@/lib/schema-org";

// Public site chrome. Lives in a route group, so /admin never shows it.
export default function SiteLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-md focus:bg-dp-navy focus:px-4 focus:py-2 focus:text-dp-offwhite"
      >
        Skip to content
      </a>
      <JsonLd data={organizationSchema()} />
      <Header />
      <main id="main">{children}</main>
      <Footer />
      <a
        href={whatsappUrl()}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`WhatsApp ${SITE.name}`}
        className="fixed right-5 bottom-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#2F821A] text-white shadow-lg hover:bg-[#256d15] sm:right-6 sm:bottom-6"
      >
        <WhatsAppIcon className="h-7 w-7" />
      </a>
      <CookieNotice />
      <Analytics />
    </>
  );
}
