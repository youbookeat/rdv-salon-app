"use client";

import { useState } from "react";

const BUTTON =
  "rounded-lg border border-neutral-200 py-2 text-xs font-medium text-neutral-600 active:bg-neutral-100";

function internationalNumber(phone: string) {
  const digits = phone.replace(/[^\d+]/g, "");
  if (digits.startsWith("+")) return digits.slice(1);
  if (digits.startsWith("00")) return digits.slice(2);
  return digits.startsWith("0") ? `33${digits.slice(1)}` : digits;
}

export function ShareLink({
  token,
  firstName,
  phone,
  businessName,
}: {
  token: string;
  firstName: string;
  phone: string;
  businessName: string;
}) {
  const [copied, setCopied] = useState(false);

  const url = () => `${window.location.origin}/c/${token}`;
  const message = () =>
    encodeURIComponent(
      `Bonjour ${firstName}, voici ton lien personnel pour réserver chez ${businessName} : ${url()}`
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
        onClick={() =>
          window.open(`https://wa.me/${internationalNumber(phone)}?text=${message()}`, "_blank")
        }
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
