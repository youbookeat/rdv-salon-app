"use client";

import { useActionState, useState } from "react";
import { changePassword, updateProfile, type FormState } from "./actions";

const INPUT = "w-full rounded-xl border border-neutral-300 px-3 py-2.5";
const SUBMIT =
  "w-full rounded-xl bg-(--accent) px-4 py-2.5 text-sm font-medium text-white active:scale-[0.98] disabled:opacity-60";

function Message({ state }: { state: FormState }) {
  if (!state) return null;
  return (
    <p role="status" className={`text-sm ${state.ok ? "text-green-700" : "text-red-600"}`}>
      {state.message}
    </p>
  );
}

type Profile = { name: string; businessName: string; email: string; accentColor: string };

export function ProfileForm({ profile }: { profile: Profile }) {
  const [state, action, pending] = useActionState(updateProfile, null);
  // Controlled, because React resets uncontrolled fields after a form action.
  const [values, setValues] = useState(profile);
  const field = (key: keyof Profile) => ({
    name: key,
    value: values[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
      setValues({ ...values, [key]: e.target.value }),
    required: true,
  });

  return (
    <form action={action} className="space-y-3 rounded-xl border border-neutral-200 bg-white p-4">
      <p className="text-sm font-medium">Mes informations</p>
      <label className="block text-xs text-neutral-500">
        Prénom
        <input {...field("name")} className={INPUT} />
      </label>
      <label className="block text-xs text-neutral-500">
        Nom affiché aux clientes
        <input {...field("businessName")} className={INPUT} />
      </label>
      <label className="block text-xs text-neutral-500">
        Email de connexion
        <input {...field("email")} type="email" className={INPUT} />
      </label>
      <label className="flex items-center justify-between text-xs text-neutral-500">
        Ma couleur
        <input {...field("accentColor")} type="color" className="h-10 w-16 rounded-lg" />
      </label>
      <Message state={state} />
      <button type="submit" disabled={pending} className={SUBMIT}>
        Enregistrer
      </button>
    </form>
  );
}

export function PasswordForm() {
  const [state, action, pending] = useActionState(changePassword, null);

  return (
    <form action={action} className="space-y-3 rounded-xl border border-neutral-200 bg-white p-4">
      <p className="text-sm font-medium">Changer mon mot de passe</p>
      <input
        name="currentPassword"
        type="password"
        autoComplete="current-password"
        placeholder="Mot de passe actuel"
        required
        className={INPUT}
      />
      <input
        name="newPassword"
        type="password"
        autoComplete="new-password"
        placeholder="Nouveau mot de passe (8 caractères min.)"
        minLength={8}
        required
        className={INPUT}
      />
      <input
        name="confirmPassword"
        type="password"
        autoComplete="new-password"
        placeholder="Répète le nouveau mot de passe"
        minLength={8}
        required
        className={INPUT}
      />
      <Message state={state} />
      <button type="submit" disabled={pending} className={SUBMIT}>
        Changer le mot de passe
      </button>
    </form>
  );
}
