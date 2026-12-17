"use client";

import { currentAttribution } from "@/lib/attribution";
import { useState, type FormEvent } from "react";

type Props = {
  type: "newsletter" | "product_notify";
  heading: string;
  body?: string;
  buttonLabel?: string;
  tone?: "navy" | "light";
};

export default function SignupForm({ type, heading, body, buttonLabel = "Subscribe", tone = "navy" }: Props) {
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [message, setMessage] = useState("");
  const onNavy = tone === "navy";

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    setStatus("sending");
    try {
      const res = await fetch("/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          email: data.get("email"),
          consent: data.get("consent") === "on",
          website: data.get("website"),
          ...currentAttribution(),
        }),
      });
      const json = (await res.json()) as { message: string };
      setMessage(json.message);
      setStatus(res.ok ? "done" : "error");
      if (res.ok) form.reset();
    } catch {
      setMessage("Something went wrong. Please try again.");
      setStatus("error");
    }
  }

  const label = onNavy ? "text-dp-offwhite" : "text-dp-navy";
  const sub = onNavy ? "text-dp-on-navy-3" : "text-dp-ink-3";

  return (
    <div className="space-y-3">
      <div>
        <h3 className={`text-base font-bold ${label}`}>{heading}</h3>
        {body ? <p className={`mt-1 text-sm ${sub}`}>{body}</p> : null}
      </div>
      <form onSubmit={onSubmit} className="space-y-3" noValidate>
        <div className="flex min-w-0 flex-col gap-2 sm:flex-row">
          <label htmlFor={`${type}-email`} className="sr-only">Email address</label>
          <input
            id={`${type}-email`}
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="you@company.com"
            className="min-h-11 w-full min-w-0 flex-1 rounded-lg border border-dp-line bg-white px-3 text-base text-dp-ink-2"
          />
          <button
            type="submit"
            disabled={status === "sending"}
            className="min-h-11 shrink-0 rounded-lg bg-dp-orange px-5 font-bold text-dp-navy hover:bg-[#e65700] disabled:opacity-60"
          >
            {status === "sending" ? "Sending..." : buttonLabel}
          </button>
        </div>
        <label className={`flex items-start gap-2 text-sm ${sub}`}>
          <input name="consent" type="checkbox" required className="mt-1 h-4 w-4" />
          <span>I agree to be contacted about Dovepeak Technologies. See the Privacy Policy.</span>
        </label>
        {/* Honeypot: hidden from people, filled by bots */}
        <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
        <p role="status" aria-live="polite" className={`text-sm ${status === "error" ? "text-[#B42318]" : sub}`}>
          {message}
        </p>
      </form>
    </div>
  );
}
