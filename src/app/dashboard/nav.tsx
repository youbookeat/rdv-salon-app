"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/icons";

const TABS = [
  { href: "/dashboard", label: "Planning", icon: "calendar" },
  { href: "/dashboard/clients", label: "Clientes", icon: "users" },
  { href: "/dashboard/services", label: "Prestations", icon: "sparkle" },
  { href: "/dashboard/hours", label: "Horaires", icon: "clock" },
] as const;

export function DashboardNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-neutral-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
      <ul className="mx-auto grid max-w-lg grid-cols-4">
        {TABS.map((tab) => {
          const active = tab.href === "/dashboard" ? pathname === tab.href : pathname.startsWith(tab.href);
          return (
            <li key={tab.href}>
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={`flex flex-col items-center gap-1 py-2 text-[11px] ${
                  active ? "font-semibold text-neutral-900" : "text-neutral-400"
                }`}
              >
                <span className={`rounded-full px-4 py-1 ${active ? "badge-accent" : ""}`}>
                  <Icon name={tab.icon} className="h-5 w-5" />
                </span>
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
