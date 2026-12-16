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
    const others = parse(read()).filter(
      (link) => link.token !== token && link.businessName !== businessName
    );
    write([{ token, businessName }, ...others]);
  }, [token, businessName]);

  return null;
}

// A link that stopped working should not stay on the home page.
export function ForgetLink({ token }: { token: string }) {
  useEffect(() => {
    write(parse(read()).filter((link) => link.token !== token));
  }, [token]);

  return null;
}

function write(links: SavedLink[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(links));
  } catch {
    // storage refused (private browsing): the link from the message still works
  }
}

const subscribe = () => () => {};

export function SavedLinks({ businessName }: { businessName: string }) {
  const links = parse(useSyncExternalStore(subscribe, read, () => "[]")).filter(
    (link) => link.businessName === businessName
  );
  if (links.length === 0) return null;

  return (
    <div className="mb-3 space-y-2">
      {links.map((link) => (
        <Link
          key={link.token}
          href={`/c/${link.token}`}
          className="block rounded-xl btn-accent px-4 py-3 text-center text-sm font-medium text-white active:scale-[0.98]"
        >
          Réserver chez {link.businessName}
        </Link>
      ))}
    </div>
  );
}
