"use client";

import Link from "next/link";
import { useState } from "react";

export function InviteLink({ invite }: { invite: string }) {
  const [copied, setCopied] = useState(false);
  const path = `/inscription?invite=${invite}`;

  async function copy() {
    const url = `${window.location.origin}${path}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copie ce lien :", url);
    }
  }

  return (
    <section className="card space-y-3 rounded-2xl p-4">
      <p className="text-sm font-medium">Ajouter un professionnel</p>
      <p className="text-xs text-neutral-500">
        Ce lien permet de créer un seul compte, pendant 7 jours. La personne choisit elle-même son
        mot de passe.
      </p>
      <Link
        href={path}
        className="btn-accent block rounded-xl px-4 py-2.5 text-center text-sm font-medium"
      >
        Créer le compte maintenant
      </Link>
      <button
        type="button"
        onClick={copy}
        className="w-full rounded-lg border border-neutral-200 py-2 text-xs font-medium text-neutral-600"
      >
        {copied ? "Lien copié ✓" : "Copier le lien d'invitation"}
      </button>
    </section>
  );
}
