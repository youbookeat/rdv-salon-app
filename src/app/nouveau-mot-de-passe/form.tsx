"use client";

import { useActionState, useState } from "react";
import { resetPassword } from "./actions";

const INPUT = "mt-1 w-full rounded-xl border border-neutral-300 px-4 py-3 text-neutral-900";

export function ResetForm({ code }: { code: string }) {
  const [error, action, pending] = useActionState(resetPassword.bind(null, code), null);
  // Controlled, because React resets uncontrolled fields after a form action.
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [visible, setVisible] = useState(false);
  const common = {
    type: visible ? "text" : "password",
    autoComplete: "new-password",
    autoCapitalize: "none",
    autoCorrect: "off",
    spellCheck: false,
    minLength: 8,
    required: true,
    className: INPUT,
  };

  return (
    <form action={action} className="card space-y-3 rounded-2xl p-5">
      <label className="block text-sm text-neutral-600">
        Nouveau mot de passe (8 caractères minimum)
        <input
          name="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          {...common}
        />
      </label>
      <label className="block text-sm text-neutral-600">
        Répète-le
        <input
          name="confirmPassword"
          value={confirmation}
          onChange={(e) => setConfirmation(e.target.value)}
          {...common}
        />
      </label>
      <button
        type="button"
        onClick={() => setVisible(!visible)}
        className="py-1 text-sm text-neutral-600 underline"
      >
        {visible ? "Masquer les mots de passe" : "Afficher les mots de passe"}
      </button>
      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="btn-accent w-full rounded-xl px-4 py-3 text-base font-medium active:scale-[0.98] disabled:opacity-60"
      >
        {pending ? "Enregistrement..." : "Enregistrer et me connecter"}
      </button>
    </form>
  );
}
