"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ChevronDown, Menu, X } from "lucide-react";
import { pillars } from "@/content/pillars";

const mainLinks = [
  { label: "Sectors", href: "/sectors" },
  { label: "Work", href: "/work" },
  { label: "Updates", href: "/updates" },
  { label: "About", href: "/about" },
];

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [whatOpen, setWhatOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-dp-line bg-dp-white">
      <nav aria-label="Main" className="mx-auto flex h-20 max-w-[1200px] items-center justify-between px-5 sm:px-8">
        <Link href="/" aria-label="Dovepeak Technologies, home" className="flex items-center">
          <Image
            src="/brand/logos/logo-horizontal-color.png"
            alt="Dovepeak Technologies"
            width={1209}
            height={354}
            priority
            className="h-9 w-auto"
          />
        </Link>

        {/* Desktop navigation */}
        <ul className="hidden items-center gap-7 lg:flex">
          <li className="relative">
            <button
              type="button"
              aria-expanded={whatOpen}
              aria-controls="what-we-do-menu"
              onClick={() => setWhatOpen((v) => !v)}
              onBlur={(e) => {
                if (!e.currentTarget.parentElement?.contains(e.relatedTarget)) setWhatOpen(false);
              }}
              className="flex items-center gap-1 text-[15px] font-semibold text-dp-navy hover:text-dp-orange-text"
            >
              What We Do <ChevronDown className="h-4 w-4" aria-hidden="true" />
            </button>
            {whatOpen ? (
              <ul
                id="what-we-do-menu"
                className="absolute top-full left-0 mt-3 w-72 rounded-xl border border-dp-line bg-dp-white p-2 shadow-lg"
              >
                {pillars.map((p) => (
                  <li key={p.slug}>
                    <Link
                      href={p.href}
                      onClick={() => setWhatOpen(false)}
                      className="block rounded-lg px-3 py-2.5 hover:bg-dp-offwhite"
                    >
                      <span className="block text-[15px] font-semibold text-dp-navy">{p.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : null}
          </li>
          {mainLinks.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="text-[15px] font-semibold text-dp-navy hover:text-dp-orange-text">
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-3">
          <Link
            href="/contact#book"
            className="inline-flex min-h-11 items-center rounded-lg bg-dp-orange px-4 text-[15px] font-bold text-dp-navy hover:bg-[#e65700] sm:px-5"
          >
            <span className="sm:hidden">Book</span>
            <span className="hidden sm:inline">Book a Consultation</span>
          </Link>
          <button
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen((v) => !v)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-dp-navy lg:hidden"
          >
            {menuOpen ? <X className="h-6 w-6" aria-hidden="true" /> : <Menu className="h-6 w-6" aria-hidden="true" />}
          </button>
        </div>
      </nav>

      {/* Mobile navigation. The booking button stays visible in the bar above (brief 5). */}
      {menuOpen ? (
        <div id="mobile-menu" className="border-t border-dp-line bg-dp-white px-5 pb-6 lg:hidden">
          <p className="pt-4 pb-2 text-[13px] font-bold tracking-[2px] text-dp-ink-3 uppercase">What we do</p>
          <ul className="space-y-1">
            {pillars.map((p) => (
              <li key={p.slug}>
                <Link
                  href={p.href}
                  onClick={() => setMenuOpen(false)}
                  className="block min-h-11 rounded-lg px-3 py-3 text-base font-semibold text-dp-navy hover:bg-dp-offwhite"
                >
                  {p.title}
                </Link>
              </li>
            ))}
          </ul>
          <ul className="mt-4 space-y-1 border-t border-dp-line pt-4">
            {mainLinks.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  onClick={() => setMenuOpen(false)}
                  className="block min-h-11 rounded-lg px-3 py-3 text-base font-semibold text-dp-navy hover:bg-dp-offwhite"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <Link
            href="/contact#book"
            onClick={() => setMenuOpen(false)}
            className="mt-5 inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-dp-orange px-5 text-base font-bold text-dp-navy"
          >
            Book a Consultation
          </Link>
        </div>
      ) : null}
    </header>
  );
}
