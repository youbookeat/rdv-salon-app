"use client";

import { useActionState, useState } from "react";
import { register } from "./actions";

const INPUT = "w-full rounded-xl border border-neutral-300 px-4 py-3";

export function RegisterForm({ invite }: { invite: string }) {
  const [state, action, pending] = useActionState(register.bind(null, invite), null);
  // Controlled, because React resets uncontrolled fields after a form action.
  const [values, setValues] = useState({ name: "", businessName: "", email: "" });
  const field = (key: keyof typeof values) => ({
    name: key,
    value: values[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
      setValues({ ...values, [key]: e.target.value }),
    required: true,
    className: INPUT,
  });

  return (
    <form action={action} className="card space-y-3 rounded-2xl p-5">
      <label className="block text-sm text-neutral-600">
        Ton prénom
        <input {...field("name")} autoComplete="given-name" />
      </label>
      <label className="block text-sm text-neutral-600">
        Nom de ton salon (vu par les clientes)
        <input {...field("businessName")} autoComplete="organization" />
      </label>
      <label className="block text-sm text-neutral-600">
        Ton email
        <input {...field("email")} type="email" autoComplete="email" />
      </label>
      <label className="block text-sm text-neutral-600">
        Mot de passe (8 caractères minimum)
        <input
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
          className={INPUT}
        />
      </label>
      <label className="block text-sm text-neutral-600">
        Répète le mot de passe
        <input
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
          className={INPUT}
        />
      </label>
      {state?.error && (
        <p role="alert" className="text-sm text-red-600">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="btn-accent w-full rounded-xl px-4 py-3 text-base font-medium active:scale-[0.98] disabled:opacity-60"
      >
        {pending ? "Création..." : "Créer mon compte"}
      </button>
    </form>
  );
}
