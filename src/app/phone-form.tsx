"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { findByPhone } from "./phone-actions";

export function PhoneForm() {
  const [state, action, pending] = useActionState(findByPhone, null);
  const [phone, setPhone] = useState("");

  return (
    <div className="space-y-3">
      <form action={action} className="space-y-3">
        <label className="block text-sm text-neutral-600">
          Ton numéro de téléphone
          <input
            name="phone"
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            required
            placeholder="06 12 34 56 78"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="mt-1 w-full rounded-xl border border-neutral-300 px-4 py-3 text-neutral-900"
          />
        </label>
        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-xl bg-neutral-900 px-4 py-3 text-sm font-medium text-white active:scale-[0.98] disabled:opacity-60"
        >
          {pending ? "Recherche..." : "Prendre rendez-vous"}
        </button>
      </form>

      {state?.error && (
        <p role="alert" className="text-sm text-red-600">
          {state.error}
        </p>
      )}

      {state?.choices && (
        <div className="space-y-2">
          <p className="text-sm font-medium text-neutral-700">Chez qui veux-tu réserver ?</p>
          {state.choices.map((choice) => (
            <Link
              key={choice.token}
              href={`/c/${choice.token}`}
              className="block rounded-xl border border-neutral-300 px-4 py-3 text-center text-sm font-medium"
            >
              {choice.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
