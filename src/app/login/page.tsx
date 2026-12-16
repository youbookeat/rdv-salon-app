"use client";

import Link from "next/link";
import { BrandMark } from "@/components/icons";
import { useActionState, useState } from "react";
import { loginAction } from "./actions";

export default function LoginPage() {
  const [error, formAction, pending] = useActionState(loginAction, null);
  // Controlled, because React resets uncontrolled fields after a form action.
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);

  return (
    <div className="page-glow flex min-h-screen flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-7 text-center">
          <BrandMark />
          <h1 className="text-3xl font-semibold text-neutral-900">Espace professionnel</h1>
          <p className="mt-1 text-sm text-neutral-500">Connecte-toi pour gérer ton planning.</p>
        </div>

        <form action={formAction} className="card space-y-4 rounded-2xl p-5">
          <div>
            <label htmlFor="email" className="mb-1 block text-sm font-medium text-neutral-700">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full rounded-xl border border-neutral-300 px-4 py-3 outline-none focus:border-neutral-900"
            />
          </div>

          <div>
            <label htmlFor="password" className="mb-1 block text-sm font-medium text-neutral-700">
              Mot de passe
            </label>
            <input
              id="password"
              name="password"
              type={visible ? "text" : "password"}
              autoComplete="current-password"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full rounded-xl border border-neutral-300 px-4 py-3 outline-none focus:border-neutral-900"
            />
            <button
              type="button"
              onClick={() => setVisible(!visible)}
              className="mt-1 py-1 text-sm text-neutral-600 underline"
            >
              {visible ? "Masquer le mot de passe" : "Afficher le mot de passe"}
            </button>
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={pending}
            className="w-full rounded-xl btn-accent px-4 py-3 text-base font-medium text-white transition active:scale-[0.98] disabled:opacity-60"
          >
            {pending ? "Connexion..." : "Se connecter"}
          </button>
        </form>

        <Link href="/" className="mt-6 block text-center text-sm text-neutral-600 underline">
          Tu es une cliente ? C&apos;est par ici
        </Link>
      </div>
    </div>
  );
}
