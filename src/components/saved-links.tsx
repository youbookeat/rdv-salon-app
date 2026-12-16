"use client";

import Link from "next/link";
import { useEffect, useSyncExternalStore } from "react";

const KEY = "rdv_links";

type SavedLink = { token: string; businessName: string };

function read(): string {
  try {
    return localStorage.getItem(KEY) ?? "[]";
  } catch {
    return "[]";
  }
}

function parse(raw: string): SavedLink[] {
  try {
    const links = JSON.parse(raw);
    return Array.isArray(links) ? links : [];
  } catch {
    return [];
  }
}

// Keeps a client's personal link on her own device, so the home page can offer it again.
export function RememberLink({ token, businessName }: SavedLink) {
  useEffect(() => {
    const others = parse(read()).filter((link) => link.token !== token);
    try {
      localStorage.setItem(KEY, JSON.stringify([{ token, businessName }, ...others]));
    } catch {
      // storage refused (private browsing): the link from the message still works
    }
  }, [token, businessName]);

  return null;
}

const subscribe = () => () => {};

export function SavedLinks() {
  const links = parse(useSyncExternalStore(subscribe, read, () => "[]"));
  if (links.length === 0) return null;

  return (
    <div className="mb-3 space-y-2">
      {links.map((link) => (
        <Link
          key={link.token}
          href={`/c/${link.token}`}
          className="block rounded-xl bg-neutral-900 px-4 py-3 text-center text-sm font-medium text-white active:scale-[0.98]"
        >
          Réserver chez {link.businessName}
        </Link>
      ))}
    </div>
  );
}
