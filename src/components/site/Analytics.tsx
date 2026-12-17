"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { useConsent } from "@/lib/consent";

// IDs come from the build environment. Each tool is skipped when its ID is
// missing or malformed, so nothing is loaded until the IDs are supplied.
const GA_ID = process.env.NEXT_PUBLIC_GA_ID ?? "";
const META_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID ?? "";
const validGa = /^G-[A-Z0-9]{4,20}$/.test(GA_ID) ? GA_ID : "";
const validMeta = /^\d{5,20}$/.test(META_ID) ? META_ID : "";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

export default function Analytics() {
  const consent = useConsent();
  const pathname = usePathname();
  const granted = consent === "granted";

  // Single-page navigations do not reload the tags, so report each page view.
  useEffect(() => {
    if (granted && validGa) window.gtag?.("event", "page_view", { page_path: pathname });
    if (granted && validMeta) window.fbq?.("track", "PageView");
  }, [granted, pathname]);

  if (!granted) return null;

  return (
    <>
      {validGa ? (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${validGa}`} strategy="afterInteractive" />
          <Script id="ga-init" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config','${validGa}',{anonymize_ip:true});`}
          </Script>
        </>
      ) : null}
      {validMeta ? (
        <Script id="meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${validMeta}');fbq('track','PageView');`}
        </Script>
      ) : null}
    </>
  );
}
