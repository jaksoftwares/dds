"use client";

import Link from "next/link";
import { setConsent, useConsent } from "@/lib/consent";

export default function CookieNotice() {
  const consent = useConsent();
  if (consent !== null) return null;

  return (
    <section
      aria-label="Cookie choice"
      className="fixed inset-x-3 bottom-24 z-50 mx-auto max-w-2xl rounded-xl border border-dp-line bg-white p-5 text-dp-navy shadow-lg sm:bottom-6 sm:left-6 sm:right-auto sm:mx-0"
    >
      <p className="text-[15px] leading-relaxed">
        We use cookies to understand how the site is used. We only set them if you accept. Declining keeps the site
        fully working. <Link href="/privacy#cookies" className="font-semibold underline">Read our cookie notice</Link>.
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => setConsent("granted")}
          className="min-h-11 rounded-lg bg-dp-orange px-5 text-sm font-bold text-dp-navy hover:bg-[#e65700]"
        >
          Accept analytics
        </button>
        <button
          type="button"
          onClick={() => setConsent("denied")}
          className="min-h-11 rounded-lg border-2 border-dp-navy px-5 text-sm font-bold text-dp-navy hover:bg-dp-navy hover:text-white"
        >
          Decline
        </button>
      </div>
    </section>
  );
}
