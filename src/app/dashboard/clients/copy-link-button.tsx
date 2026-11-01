"use client";

import { useState } from "react";

export function CopyLinkButton({ token }: { token: string }) {
  const [copied, setCopied] = useState(false);

  async function handleClick() {
    const url = `${window.location.origin}/c/${token}`;

    if (navigator.share) {
      try {
        await navigator.share({ url, title: "Lien de réservation" });
        return;
      } catch {
        // user cancelled the share sheet, fall through to clipboard copy
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard unavailable, nothing more we can do silently
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className="mt-2 w-full rounded-lg border border-neutral-200 py-2 text-xs font-medium text-neutral-600 active:bg-neutral-100"
    >
      {copied ? "Lien copié ✓" : "Partager son lien de réservation"}
    </button>
  );
}
