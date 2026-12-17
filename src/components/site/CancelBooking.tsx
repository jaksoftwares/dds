"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function CancelBooking({ reference, token }: { reference: string; token: string }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function cancel() {
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/booking/${reference}/cancel`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      const json = (await res.json()) as { message?: string };
      if (!res.ok) {
        setError(json.message ?? "We could not cancel this booking. Please call us.");
        setBusy(false);
        return;
      }
      router.refresh();
    } catch {
      setError("We could not cancel this booking. Check your connection and try again.");
      setBusy(false);
    }
  }

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="min-h-11 rounded-lg border-2 border-dp-navy px-5 font-bold text-dp-navy hover:bg-dp-navy hover:text-white"
      >
        Cancel this consultation
      </button>
    );
  }

  return (
    <div className="space-y-3 rounded-lg border border-dp-line p-4">
      <p className="font-semibold text-dp-navy">Cancel this consultation?</p>
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={cancel}
          disabled={busy}
          className="min-h-11 rounded-lg bg-[#B42318] px-5 font-bold text-white disabled:opacity-60"
        >
          {busy ? "Cancelling…" : "Yes, cancel it"}
        </button>
        <button type="button" onClick={() => setConfirming(false)} className="min-h-11 px-5 font-bold text-dp-navy underline">
          Keep my booking
        </button>
      </div>
      {error ? <p role="alert" className="text-sm font-semibold text-[#B42318]">{error}</p> : null}
    </div>
  );
}
