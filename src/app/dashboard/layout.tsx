import Link from "next/link";
import { requireProfessional } from "./actions.shared";
import { DashboardNav } from "./nav";
import { LogoutButton } from "./logout-button";

export default async function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  const professional = await requireProfessional();

  return (
    <div className="flex min-h-screen flex-col" style={{ "--accent": professional.accentColor } as React.CSSProperties}>
      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-neutral-200 bg-white px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-(--accent)" />
          <div>
            <p className="text-sm font-semibold leading-tight">{professional.businessName}</p>
            <p className="text-xs leading-tight text-neutral-500">{professional.name}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/dashboard/account" className="text-xs font-medium text-neutral-600">
            ⚙️ Mon compte
          </Link>
          <LogoutButton />
        </div>
      </header>

      <main className="flex-1 px-4 pb-24 pt-4">{children}</main>

      <DashboardNav />
    </div>
  );
}
