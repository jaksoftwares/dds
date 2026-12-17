"use client";

import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { sectors } from "@/content/sectors";
import { NEED_OPTIONS } from "@/content/needs";
import { currentAttribution } from "@/lib/attribution";

type Slot = { startsAt: string; label: string };

type Props = {
  mode: "new" | "reschedule";
  min: string;
  max: string;
  reference?: string;
  token?: string;
};

const field =
  "min-h-11 w-full rounded-lg border border-dp-line bg-white px-3 text-base text-dp-ink-2 placeholder:text-dp-ink-3";
const label = "mb-1.5 block text-sm font-semibold text-dp-navy";

function prettyDate(value: string): string {
  const [y, m, d] = value.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-GB", {
    timeZone: "UTC",
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

/**
 * Pick a date and a free time, then book (new) or move (reschedule) it.
 * Slots come from /api/booking/slots, which applies all the rules on the server.
 */
export default function BookingPicker({ mode, min, max, reference, token }: Props) {
  const router = useRouter();
  const [date, setDate] = useState("");
  const [slots, setSlots] = useState<Slot[] | null>(null);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selected, setSelected] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "error">("idle");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const latestDate = useRef("");

  async function loadSlots(value: string) {
    latestDate.current = value;
    setSlots(null);
    setSelected("");
    if (!value) return;
    setLoadingSlots(true);
    const params = new URLSearchParams({ date: value });
    if (mode === "reschedule" && reference && token) {
      params.set("ref", reference);
      params.set("token", token);
    }
    try {
      const res = await fetch(`/api/booking/slots?${params.toString()}`, { cache: "no-store" });
      const json = (await res.json()) as { slots?: Slot[]; message?: string };
      if (latestDate.current !== value) return; // a newer date was picked meanwhile
      setSlots(res.ok ? json.slots ?? [] : []);
      if (!res.ok) setError(json.message ?? "We could not load times. Please try again.");
    } catch {
      if (latestDate.current === value) setError("We could not load times. Check your connection and try again.");
    } finally {
      if (latestDate.current === value) setLoadingSlots(false);
    }
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setFieldErrors({});
    if (!selected) {
      setError("Choose a date and a time first.");
      return;
    }
    const form = e.currentTarget;
    const data = new FormData(form);

    const body =
      mode === "new"
        ? {
            startsAt: selected,
            name: String(data.get("name") ?? ""),
            email: String(data.get("email") ?? ""),
            phone: String(data.get("phone") ?? ""),
            organization: String(data.get("organization") ?? ""),
            sector: String(data.get("sector") ?? ""),
            need: String(data.get("need") ?? ""),
            message: String(data.get("message") ?? ""),
            consent: data.get("consent") === "on" ? true : false,
            website: String(data.get("website") ?? ""),
            ...currentAttribution(),
          }
        : { token, startsAt: selected };

    const url = mode === "new" ? "/api/booking" : `/api/booking/${reference}/reschedule`;
    setStatus("sending");
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = (await res.json()) as { redirectTo?: string; message?: string };
      if (res.ok && json.redirectTo) {
        router.push(json.redirectTo);
        return;
      }
      setStatus("error");
      setError(json.message ?? "We could not save this. Please try again.");
      if (res.status === 409 && date) await loadSlots(date); // the time was taken: refresh the list
    } catch {
      setStatus("error");
      setError("We could not save this. Check your connection and try again.");
    }
  }

  const submitLabel =
    mode === "new"
      ? status === "sending" ? "Booking…" : "Book my free consultation"
      : status === "sending" ? "Moving…" : "Move to this time";

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6" aria-describedby="booking-status">
      <div>
        <label htmlFor="booking-date" className={label}>
          1. Choose a date <span className="font-normal text-dp-ink-3">(Nairobi time)</span>
        </label>
        <input
          id="booking-date"
          type="date"
          min={min}
          max={max}
          value={date}
          onChange={(e) => {
            setDate(e.target.value);
            loadSlots(e.target.value);
          }}
          className={field}
        />
      </div>

      <fieldset>
        <legend className={label}>2. Choose a time</legend>
        {!date ? (
          <p className="text-[15px] text-dp-ink-3">Pick a date to see free times.</p>
        ) : loadingSlots ? (
          <p className="text-[15px] text-dp-ink-3" role="status">Checking free times…</p>
        ) : slots && slots.length === 0 ? (
          <p className="text-[15px] text-dp-ink-3">
            No free times on {prettyDate(date)}. Choose another date, or WhatsApp us and we will find one.
          </p>
        ) : slots ? (
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {slots.map((slot) => {
              const active = selected === slot.startsAt;
              return (
                <button
                  key={slot.startsAt}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelected(slot.startsAt)}
                  className={`min-h-11 rounded-lg border-2 text-[15px] font-bold transition-colors ${
                    active
                      ? "border-dp-navy bg-dp-navy text-white"
                      : "border-dp-line bg-white text-dp-navy hover:border-dp-navy"
                  }`}
                >
                  {slot.label}
                </button>
              );
            })}
          </div>
        ) : null}
        {selected ? (
          <p className="mt-3 text-[15px] font-semibold text-dp-navy">
            Selected: {prettyDate(date)} at {slots?.find((s) => s.startsAt === selected)?.label} (Nairobi time)
          </p>
        ) : null}
      </fieldset>

      {mode === "new" ? (
        <fieldset className="space-y-4">
          <legend className={label}>3. Your details</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="b-name" className={label}>Name <span className="text-[#B42318]">*</span></label>
              <input id="b-name" name="name" autoComplete="name" required className={field} />
            </div>
            <div>
              <label htmlFor="b-email" className={label}>Email <span className="text-[#B42318]">*</span></label>
              <input id="b-email" name="email" type="email" autoComplete="email" required className={field} />
            </div>
            <div>
              <label htmlFor="b-phone" className={label}>Phone or WhatsApp</label>
              <input id="b-phone" name="phone" type="tel" autoComplete="tel" className={field} />
            </div>
            <div>
              <label htmlFor="b-org" className={label}>Organization</label>
              <input id="b-org" name="organization" autoComplete="organization" className={field} />
            </div>
            <div>
              <label htmlFor="b-sector" className={label}>Sector</label>
              <select id="b-sector" name="sector" defaultValue="" className={field}>
                <option value="">Select a sector</option>
                {sectors.map((s) => (
                  <option key={s.slug} value={s.name}>{s.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="b-need" className={label}>What do you need?</label>
              <select id="b-need" name="need" defaultValue="" className={field}>
                <option value="">Choose one</option>
                {NEED_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="b-message" className={label}>Anything we should know?</label>
            <textarea id="b-message" name="message" rows={4} className="w-full rounded-lg border border-dp-line bg-white p-3 text-base text-dp-ink-2" />
          </div>
          <label className="flex items-start gap-3 text-[15px] text-dp-ink-2">
            <input name="consent" type="checkbox" className="mt-1 h-5 w-5" required />
            <span>
              I agree that Dovepeak Technologies may contact me about this booking. We use these details only to reply to
              you. <span className="text-[#B42318]">*</span>
            </span>
          </label>
          <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
        </fieldset>
      ) : null}

      <div id="booking-status" aria-live="polite">
        {error ? <p className="rounded-lg bg-[#FEF3F2] p-3 text-[15px] text-[#B42318]">{error}</p> : null}
        {Object.values(fieldErrors).map((msg) => (
          <p key={msg} className="text-sm text-[#B42318]">{msg}</p>
        ))}
      </div>

      <button
        type="submit"
        disabled={status === "sending" || !selected}
        className="min-h-12 w-full rounded-lg bg-dp-orange px-6 text-base font-bold text-dp-navy hover:bg-[#e65700] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
      >
        {submitLabel}
      </button>
    </form>
  );
}
