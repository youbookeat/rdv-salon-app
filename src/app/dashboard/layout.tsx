import Link from "next/link";
import { Icon } from "@/components/icons";
import { requireProfessional } from "./actions.shared";
import { DashboardNav } from "./nav";
import { LogoutButton } from "./logout-button";

export default async function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  const professional = await requireProfessional();

  return (
    <div
      className="page-glow flex min-h-screen flex-col"
      style={{ "--accent": professional.accentColor } as React.CSSProperties}
    >
      <header className="sticky top-0 z-10 flex items-center justify-between gap-2 border-b border-neutral-200 bg-white/90 px-4 py-3 backdrop-blur">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="btn-accent flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-display text-lg">
            {professional.businessName.charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="truncate font-display text-base leading-tight">{professional.businessName}</p>
            <p className="truncate text-xs leading-tight text-neutral-500">{professional.name}</p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <Link
            href="/dashboard/account"
            className="flex items-center gap-1 text-xs font-medium text-neutral-600"
          >
            <Icon name="user" className="h-4 w-4" />
            Compte
          </Link>
          <LogoutButton />
        </div>
      </header>

      <main className="mx-auto w-full max-w-lg flex-1 px-4 pb-28 pt-5 has-[[data-wide]]:max-w-4xl">{children}</main>

      <DashboardNav />
    </div>
  );
}
