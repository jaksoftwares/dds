"use client";

import { useActionState } from "react";
import { setPassword, type SetPasswordState } from "./actions";

const initial: SetPasswordState = {};
const input = "w-full rounded-lg border border-[#DCDCEA] bg-white px-3 py-2.5 text-base";

export default function SetPasswordForm({ token }: { token: string }) {
  const [state, formAction, pending] = useActionState(setPassword, initial);
  return (
    <form action={formAction} className="space-y-5" noValidate>
      <input type="hidden" name="token" value={token} />
      <div className="space-y-1.5">
        <label htmlFor="password" className="block text-sm font-semibold">New password</label>
        <input id="password" name="password" type="password" autoComplete="new-password" minLength={12} required className={input} />
        <p className="text-xs text-[#4A4A68]">At least 12 characters. A passphrase of three or four words works well.</p>
      </div>
      <div className="space-y-1.5">
        <label htmlFor="confirm" className="block text-sm font-semibold">Confirm password</label>
        <input id="confirm" name="confirm" type="password" autoComplete="new-password" required className={input} />
      </div>
      {state.error ? <p role="alert" className="text-sm font-semibold text-[#B42318]">{state.error}</p> : null}
      <button type="submit" disabled={pending} className="w-full rounded-lg bg-[#FF6300] px-4 py-3 font-bold text-[#000027] disabled:opacity-60">
        {pending ? "Saving..." : "Set password and sign in"}
      </button>
    </form>
  );
}
