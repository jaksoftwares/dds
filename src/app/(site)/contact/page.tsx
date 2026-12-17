import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import Section from "@/components/site/Section";
import SectionHeader from "@/components/site/SectionHeader";
import EnquiryForm from "@/components/site/EnquiryForm";
import { NEED_OPTIONS } from "@/content/needs";
import WhatsAppIcon from "@/components/site/WhatsAppIcon";
import { SITE, whatsappUrl } from "@/content/site";
import BookingPicker from "@/components/site/BookingPicker";
import { bookingDateRange, getActiveBookingTypes } from "@/lib/booking/service";

export const metadata: Metadata = {
  title: "Contact",
  description: "Book a free 30-minute consultation, send us a message, or WhatsApp us. Nairobi, Kenya.",
  alternates: { canonical: "/contact" },
};

type Props = { searchParams: Promise<{ need?: string }> };

export default async function ContactPage({ searchParams }: Props) {
  const { need } = await searchParams;
  const defaultNeed = NEED_OPTIONS.some((o) => o.value === need) ? need : undefined;
  const range = await bookingDateRange();
  const types = (await getActiveBookingTypes()).map((t) => ({ slug: t.slug, name: t.name, minutes: t.minutes }));

  return (
    <>
      <Section tone="navy">
        <SectionHeader as="h1"
          tone="navy"
          eyebrow="Contact"
          title="Let's build together."
          intro={`Book a free 30-minute consultation. Bring an idea, a system that needs rebuilding, or a business ready to scale. ${SITE.responseTime}`}
        />
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <a
            href={whatsappUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-[#2F821A] px-6 font-bold text-white hover:bg-[#256d15]"
          >
            <WhatsAppIcon className="h-5 w-5" /> WhatsApp us
          </a>
          <a href="tel:+254115749711" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border-2 border-dp-offwhite px-6 font-bold text-dp-offwhite hover:bg-dp-offwhite hover:text-dp-navy">
            <Phone className="h-5 w-5" aria-hidden="true" /> Call {SITE.phoneDisplay}
          </a>
        </div>
      </Section>

      <Section tone="light">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr]">
          <div id="book" className="scroll-mt-28 space-y-6">
            <h2 className="text-2xl font-extrabold text-dp-navy sm:text-3xl">Book a free consultation</h2>
            <p className="text-[16px] text-dp-ink-3">
              Pick a time that suits you. You get an instant confirmation, a calendar file, and a link to move or cancel
              the booking. Not sure what to book? Send us a message instead.
            </p>
            <ul className="space-y-4 text-[15px] text-dp-ink-2">
              <li className="flex gap-3">
                <Mail className="mt-1 h-5 w-5 shrink-0 text-dp-navy" aria-hidden="true" />
                <a href={`mailto:${SITE.email}`} className="font-semibold underline">{SITE.email}</a>
              </li>
              <li className="flex gap-3">
                <Phone className="mt-1 h-5 w-5 shrink-0 text-dp-navy" aria-hidden="true" />
                <span>{SITE.phoneDisplay} <span className="text-dp-ink-3">({SITE.phoneIntl})</span></span>
              </li>
              <li className="flex gap-3">
                <MapPin className="mt-1 h-5 w-5 shrink-0 text-dp-navy" aria-hidden="true" />
                <span>{SITE.addressLine}</span>
              </li>
              <li className="flex gap-3">
                <Clock className="mt-1 h-5 w-5 shrink-0 text-dp-navy" aria-hidden="true" />
                <span className="space-y-1">
                  {SITE.hours.map((h) => (
                    <span key={h.days} className="block">{h.days}: {h.time}</span>
                  ))}
                </span>
              </li>
            </ul>
          </div>

          <div className="space-y-12">
            <div className="rounded-xl bg-white p-6 shadow-sm sm:p-8">
              <BookingPicker mode="new" min={range.min} max={range.max} types={types} />
            </div>
            <div id="message" className="scroll-mt-28">
              <h2 className="mb-6 text-2xl font-extrabold text-dp-navy">Or send us a message</h2>
              <EnquiryForm defaultNeed={defaultNeed} />
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
