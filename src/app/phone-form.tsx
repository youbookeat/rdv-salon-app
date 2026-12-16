"use client";

import { useActionState, useState } from "react";
import { findByPhone } from "./phone-actions";

export function PhoneForm({ slug }: { slug: string }) {
  const [state, action, pending] = useActionState(findByPhone.bind(null, slug), null);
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
          className="w-full rounded-xl btn-accent px-4 py-3 text-sm font-medium text-white active:scale-[0.98] disabled:opacity-60"
        >
          {pending ? "Recherche..." : "Prendre rendez-vous"}
        </button>
      </form>

      {state?.error && (
        <p role="alert" className="text-sm text-red-600">
          {state.error}
        </p>
      )}
    </div>
  );
}
