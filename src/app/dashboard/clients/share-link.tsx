"use client";

import { useState } from "react";
import { internationalNumber } from "@/lib/phone";

const BUTTON =
  "rounded-lg border border-neutral-200 py-2 text-xs font-medium text-neutral-600 active:bg-neutral-100";

// Sends the professional's booking page. Without a client, she picks the contact in the app.
export function ShareLink({
  slug,
  businessName,
  firstName,
  phone = "",
}: {
  slug: string;
  businessName: string;
  firstName?: string;
  phone?: string;
}) {
  const [copied, setCopied] = useState(false);

  const url = () => `${window.location.origin}/p/${slug}`;
  const message = () =>
    encodeURIComponent(
      `Bonjour${firstName ? ` ${firstName}` : ""}, réserve ton rendez-vous chez ${businessName} avec ton numéro de téléphone : ${url()}`
    );

  async function copy() {
    try {
      await navigator.clipboard.writeText(url());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copie ce lien :", url());
    }
  }

  return (
    <div className="mt-2 grid grid-cols-3 gap-2">
      <button
        type="button"
        className={BUTTON}
        onClick={() => {
          const number = phone ? internationalNumber(phone) : "";
          window.open(`https://wa.me/${number}?text=${message()}`, "_blank");
        }}
      >
        WhatsApp
      </button>
      <button
        type="button"
        className={BUTTON}
        onClick={() => {
          window.location.href = `sms:${phone.replace(/[^\d+]/g, "")}?&body=${message()}`;
        }}
      >
        SMS
      </button>
      <button type="button" className={BUTTON} onClick={copy}>
        {copied ? "Copié ✓" : "Copier"}
      </button>
    </div>
  );
}
