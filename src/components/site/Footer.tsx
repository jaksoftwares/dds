import Image from "next/image";
import Link from "next/link";
import { Mail, MapPin, Phone, Clock } from "lucide-react";
import { SITE, whatsappUrl } from "@/content/site";
import { pillars } from "@/content/pillars";
import SignupForm from "./SignupForm";

const socialEntries = (Object.entries(SITE.social) as [string, string][]).filter(([, url]) => url);

export default function Footer() {
  return (
    <footer className="bg-dp-navy text-dp-on-navy-2">
      <div className="mx-auto grid max-w-[1200px] gap-12 px-5 py-16 sm:px-8 lg:grid-cols-4">
        <div className="space-y-5">
          <Image
            src="/brand/logos/logo-horizontal-on-navy.png"
            alt="Dovepeak Technologies"
            width={1209}
            height={354}
            className="h-10 w-auto"
          />
          <p className="max-w-xs text-[15px] leading-relaxed text-dp-on-navy-3">{SITE.tagline}</p>
          {socialEntries.length > 0 ? (
            <ul className="flex gap-3" aria-label="Social media">
              {socialEntries.map(([name, url]) => (
                <li key={name}>
                  <a href={url} target="_blank" rel="noopener noreferrer" className="text-dp-offwhite underline">
                    {name}
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <nav aria-label="What we do">
          <h2 className="mb-4 text-sm font-bold tracking-[2px] text-dp-offwhite uppercase">What We Do</h2>
          <ul className="space-y-3 text-[15px]">
            {pillars.map((p) => (
              <li key={p.slug}>
                <Link href={p.href} className="hover:text-dp-offwhite">
                  {p.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Company">
          <h2 className="mb-4 text-sm font-bold tracking-[2px] text-dp-offwhite uppercase">Company</h2>
          <ul className="space-y-3 text-[15px]">
            <li><Link href="/sectors" className="hover:text-dp-offwhite">Sectors</Link></li>
            <li><Link href="/work" className="hover:text-dp-offwhite">Work</Link></li>
            <li><Link href="/updates" className="hover:text-dp-offwhite">Updates</Link></li>
            <li><Link href="/approach" className="hover:text-dp-offwhite">How We Work</Link></li>
            <li><Link href="/about" className="hover:text-dp-offwhite">About</Link></li>
            <li><Link href="/contact" className="hover:text-dp-offwhite">Contact</Link></li>
            <li><Link href="/privacy" className="hover:text-dp-offwhite">Privacy Policy</Link></li>
          </ul>
        </nav>

        <div className="space-y-6">
          <div>
            <h2 className="mb-4 text-sm font-bold tracking-[2px] text-dp-offwhite uppercase">Contact</h2>
            <ul className="space-y-3 text-[15px]">
              <li className="flex gap-3">
                <Phone className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  <a href="tel:+254115749711" className="hover:text-dp-offwhite">{SITE.phoneDisplay}</a>
                  {" · "}
                  <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" className="hover:text-dp-offwhite">WhatsApp</a>
                </span>
              </li>
              <li className="flex gap-3">
                <Mail className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" />
                <a href={`mailto:${SITE.email}`} className="hover:text-dp-offwhite">{SITE.email}</a>
              </li>
              <li className="flex gap-3">
                <MapPin className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{SITE.addressLine}</span>
              </li>
              <li className="flex gap-3">
                <Clock className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  {SITE.hours.map((h) => (
                    <span key={h.days} className="block">{h.days}: {h.time}</span>
                  ))}
                </span>
              </li>
            </ul>
          </div>
          <SignupForm type="newsletter" heading="Stay up to date" />
        </div>
      </div>
      <div className="border-t border-dp-line-on-navy">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-2 px-5 pt-6 pb-24 text-sm text-dp-on-navy-3 sm:flex-row sm:justify-between sm:px-8 sm:pb-6">
          <p>© {new Date().getFullYear()} Dovepeak Technologies. Nairobi, Kenya.</p>
          <Link href="/privacy" className="hover:text-dp-offwhite">Privacy Policy</Link>
        </div>
      </div>
    </footer>
  );
}
