"use client";

import { useActionState } from "react";
import { signIn, type SignInState } from "./actions";

const initialState: SignInState = {};

export default function SignInForm() {
  const [state, formAction, pending] = useActionState(signIn, initialState);

  return (
    <form action={formAction} className="space-y-5" noValidate>
      <div className="space-y-1.5">
        <label htmlFor="email" className="block text-sm font-semibold">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          defaultValue={state.email ?? ""}
          required
          className="w-full rounded-lg border border-[#DCDCEA] bg-white px-3 py-2.5 text-base focus:outline-2 focus:outline-offset-2 focus:outline-[#000027]"
        />
      </div>
      <div className="space-y-1.5">
        <label htmlFor="password" className="block text-sm font-semibold">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="w-full rounded-lg border border-[#DCDCEA] bg-white px-3 py-2.5 text-base focus:outline-2 focus:outline-offset-2 focus:outline-[#000027]"
        />
      </div>

      {state.error ? (
        <p role="alert" className="text-sm font-semibold text-[#B42318]">
          {state.error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-lg bg-[#FF6300] px-4 py-3 font-bold text-[#000027] disabled:opacity-60"
      >
        {pending ? "Signing in..." : "Sign in"}
      </button>
    </form>
  );
}
