"use client";

import { useState, type FormEvent } from "react";
import { SITE } from "@/content/site";
import { sectors } from "@/content/sectors";
import { NEED_OPTIONS } from "@/content/needs";
import { currentAttribution } from "@/lib/attribution";

const BUDGET_OPTIONS = [
  "Under KES 100,000",
  "KES 100,000 to 500,000",
  "KES 500,000 to 1,000,000",
  "Above KES 1,000,000",
  "Not sure",
];

const field =
  "min-h-11 w-full rounded-lg border border-dp-line bg-white px-3 text-base text-dp-ink-2 placeholder:text-dp-ink-3";
const label = "mb-1.5 block text-sm font-semibold text-dp-navy";

export default function EnquiryForm({ defaultNeed }: { defaultNeed?: string }) {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const body = {
      name: String(data.get("name") ?? ""),
      organization: String(data.get("organization") ?? ""),
      email: String(data.get("email") ?? ""),
      phone: String(data.get("phone") ?? ""),
      sector: String(data.get("sector") ?? ""),
      need: String(data.get("need") ?? ""),
      budget_band: String(data.get("budget") ?? ""),
      message: String(data.get("message") ?? ""),
      consent: data.get("consent") === "on",
      website: String(data.get("website") ?? ""),
      ...currentAttribution(),
    };

    const next: Record<string, string> = {};
    if (!body.name.trim()) next.name = "Enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email)) next.email = "Enter a valid email address.";
    if (!body.message.trim()) next.message = "Tell us what you need.";
    if (!body.consent) next.consent = "Please confirm so we can reply to you.";
    setErrors(next);
    if (Object.keys(next).length > 0) {
      setStatus("idle");
      return;
    }

    setStatus("sending");
    try {
      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = (await res.json()) as { message: string };
      setMessage(json.message);
      if (res.ok) {
        setStatus("sent");
        form.reset();
      } else {
        setStatus("error");
      }
    } catch {
      setMessage("We could not send your message. Please try again, or call or WhatsApp us.");
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <div role="status" className="rounded-xl border border-dp-line bg-white p-8">
        <h3 className="text-xl font-extrabold text-dp-navy">Thank you. Your message is in.</h3>
        <p className="mt-3 text-dp-ink-3">{message}</p>
        <ol className="mt-5 list-decimal space-y-2 pl-5 text-dp-ink-2">
          <li>We review your message and confirm who will reply.</li>
          <li>We reply within 2 working hours.</li>
          <li>We agree a time for a free 30-minute consultation.</li>
        </ol>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5 rounded-xl border border-dp-line bg-white p-6 sm:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className={label}>Full name <span className="text-[#B42318]">*</span></label>
          <input id="name" name="name" autoComplete="name" className={field} aria-invalid={!!errors.name} aria-describedby={errors.name ? "name-err" : undefined} />
          {errors.name ? <p id="name-err" className="mt-1 text-sm text-[#B42318]">{errors.name}</p> : null}
        </div>
        <div>
          <label htmlFor="organization" className={label}>Organization</label>
          <input id="organization" name="organization" autoComplete="organization" className={field} />
        </div>
        <div>
          <label htmlFor="email" className={label}>Email <span className="text-[#B42318]">*</span></label>
          <input id="email" name="email" type="email" autoComplete="email" className={field} aria-invalid={!!errors.email} aria-describedby={errors.email ? "email-err" : undefined} />
          {errors.email ? <p id="email-err" className="mt-1 text-sm text-[#B42318]">{errors.email}</p> : null}
        </div>
        <div>
          <label htmlFor="phone" className={label}>Phone or WhatsApp</label>
          <input id="phone" name="phone" type="tel" autoComplete="tel" className={field} />
        </div>
        <div>
          <label htmlFor="sector" className={label}>Sector</label>
          <select id="sector" name="sector" className={field} defaultValue="">
            <option value="">Select a sector</option>
            {sectors.map((s) => (
              <option key={s.slug} value={s.slug}>{s.name}</option>
            ))}
            <option value="other">Other</option>
          </select>
        </div>
        <div>
          <label htmlFor="need" className={label}>What do you need?</label>
          <select id="need" name="need" className={field} defaultValue={defaultNeed ?? ""}>
            <option value="">Select one</option>
            {NEED_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="budget" className={label}>Budget range (optional)</label>
          <select id="budget" name="budget" className={field} defaultValue="">
            <option value="">Prefer not to say</option>
            {BUDGET_OPTIONS.map((b) => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="message" className={label}>Message <span className="text-[#B42318]">*</span></label>
        <textarea id="message" name="message" rows={5} className={`${field} py-2.5`} aria-invalid={!!errors.message} aria-describedby={errors.message ? "message-err" : undefined} />
        {errors.message ? <p id="message-err" className="mt-1 text-sm text-[#B42318]">{errors.message}</p> : null}
      </div>

      <div>
        <label className="flex items-start gap-3 text-sm text-dp-ink-2">
          <input name="consent" type="checkbox" className="mt-1 h-5 w-5" aria-invalid={!!errors.consent} aria-describedby={errors.consent ? "consent-err" : undefined} />
          <span>
            I agree to Dovepeak Technologies contacting me about my enquiry. See the{" "}
            <a href="/privacy" className="underline">Privacy Policy</a>. <span className="text-[#B42318]">*</span>
          </span>
        </label>
        {errors.consent ? <p id="consent-err" className="mt-1 text-sm text-[#B42318]">{errors.consent}</p> : null}
      </div>

      {/* Honeypot: hidden from people */}
      <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

      {status === "error" ? (
        <p role="alert" className="text-sm font-semibold text-[#B42318]">{message}</p>
      ) : null}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="submit"
          disabled={status === "sending"}
          className="min-h-11 rounded-lg bg-dp-orange px-6 text-base font-bold text-dp-navy hover:bg-[#e65700] disabled:opacity-60"
        >
          {status === "sending" ? "Sending..." : "Send message"}
        </button>
        <p className="text-sm text-dp-ink-3">
          We reply within 2 working hours. Or call {SITE.phoneDisplay}.
        </p>
      </div>
    </form>
  );
}
