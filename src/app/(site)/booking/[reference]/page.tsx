import type { Metadata } from "next";
import Link from "next/link";
import Section from "@/components/site/Section";
import SectionHeader from "@/components/site/SectionHeader";
import BookingPicker from "@/components/site/BookingPicker";
import CancelBooking from "@/components/site/CancelBooking";
import ButtonLink from "@/components/site/ButtonLink";
import { SITE } from "@/content/site";
import { bookingDateRange, bookingTypeOf, changesOpen, findManagedBooking, getSettings, hasStarted } from "@/lib/booking/service";
import { formatNairobiDate, formatNairobiTime } from "@/lib/booking/time";

export const metadata: Metadata = {
  title: "Your consultation",
  robots: { index: false, follow: false },
};

type Props = {
  params: Promise<{ reference: string }>;
  searchParams: Promise<{ token?: string }>;
};

const STATUS_TEXT: Record<string, string> = {
  confirmed: "Confirmed",
  cancelled: "Cancelled",
  completed: "Completed",
  no_show: "Not attended",
};

export default async function BookingManagePage({ params, searchParams }: Props) {
  const { reference } = await params;
  const { token = "" } = await searchParams;
  const booking = await findManagedBooking(reference, token);

  if (!booking) {
    return (
      <Section tone="light">
        <SectionHeader
          tone="light"
          eyebrow="Booking"
          title="We could not find this booking."
          intro="Check the link in your confirmation email, or call us and we will help you find it."
        />
        <div className="mt-8">
          <ButtonLink href="/contact#book" variant="primary">Book a consultation</ButtonLink>
        </div>
      </Section>
    );
  }

  const whenText = `${formatNairobiDate(booking.startsAt)}, ${formatNairobiTime(booking.startsAt)} Nairobi time`;
  const isConfirmed = booking.status === "confirmed";
  const canChange = isConfirmed && (await changesOpen(booking));
  const range = canChange ? await bookingDateRange() : null;
  const settings = await getSettings();
  const type = await bookingTypeOf(booking.typeSlug);
  const isPast = hasStarted(booking);

  return (
    <>
      <Section tone="light">
        <SectionHeader
          tone="light"
          eyebrow="Your booking"
          title={isConfirmed && !isPast ? "You're booked." : "Your booking."}
          intro={`Reference ${booking.reference}. A copy of these details is in your email.`}
        />
        <dl className="mt-8 grid max-w-xl gap-4 rounded-xl bg-white p-6 shadow-sm sm:grid-cols-2">
          <div className="sm:col-span-2">
            <dt className="text-sm font-semibold text-dp-ink-3">When</dt>
            <dd className="text-lg font-bold text-dp-navy">{whenText}</dd>
          </div>
          <div>
            <dt className="text-sm font-semibold text-dp-ink-3">Session</dt>
            <dd className="font-bold text-dp-navy">{type ? `${type.name}, ${type.minutes} minutes` : "Consultation"}</dd>
          </div>
          <div>
            <dt className="text-sm font-semibold text-dp-ink-3">Status</dt>
            <dd className="font-bold text-dp-navy">{STATUS_TEXT[booking.status] ?? booking.status}</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-sm font-semibold text-dp-ink-3">Name</dt>
            <dd className="text-dp-navy">{booking.name}</dd>
          </div>
        </dl>

        {isConfirmed && !isPast ? (
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <a
              href={`/api/booking/${booking.reference}/ics?token=${encodeURIComponent(token)}`}
              className="inline-flex min-h-11 items-center justify-center rounded-lg bg-dp-navy px-5 font-bold text-white hover:opacity-90"
            >
              Add to calendar
            </a>
          </div>
        ) : null}
      </Section>

      {canChange && range ? (
        <Section tone="white">
          <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr]">
            <div className="space-y-4">
              <h2 className="text-2xl font-extrabold text-dp-navy">Move this consultation</h2>
              <p className="text-[16px] text-dp-ink-3">
                Choose a new date and time. Your current time is released once the new one is confirmed.
              </p>
              <p className="text-[15px] text-dp-ink-3">
                Changes close {settings.cancelCutoffHours} hours before the session. After that, call or WhatsApp us.
              </p>
              <div className="pt-4">
                <CancelBooking reference={booking.reference} token={token} />
              </div>
            </div>
            <div className="rounded-xl bg-white p-6 shadow-sm sm:p-8">
              <BookingPicker
                mode="reschedule"
                typeSlug={booking.typeSlug}
                min={range.min}
                max={range.max}
                reference={booking.reference}
                token={token}
              />
            </div>
          </div>
        </Section>
      ) : null}

      {isConfirmed && !canChange && !isPast ? (
        <Section tone="white">
          <p className="max-w-2xl text-[16px] text-dp-ink-2">
            Changes close {settings.cancelCutoffHours} hours before the session. To move or cancel this consultation now,
            call {SITE.phoneDisplay} or <a className="font-semibold underline" href={`https://wa.me/${SITE.whatsappNumber}`}>WhatsApp us</a>.
          </p>
        </Section>
      ) : null}

      {!isConfirmed ? (
        <Section tone="white">
          <p className="max-w-2xl text-[16px] text-dp-ink-2">
            This booking is no longer active.{" "}
            <Link href="/contact#book" className="font-semibold underline">Book another time</Link>.
          </p>
        </Section>
      ) : null}
    </>
  );
}
