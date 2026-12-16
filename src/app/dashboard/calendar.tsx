import Link from "next/link";
import { format } from "date-fns";

export function dateKey(date: Date) {
  return format(date, "yyyy-MM-dd");
}

export type View = "jour" | "mois" | "annee";

const VIEWS: [View, string][] = [
  ["jour", "Jour"],
  ["mois", "Mois"],
  ["annee", "Année"],
];

export function planningHref(view: View, date: Date) {
  return `/dashboard?${view === "jour" ? "" : `vue=${view}&`}date=${dateKey(date)}`;
}

export function ViewSwitch({ view, day }: { view: View; day: Date }) {
  return (
    <nav aria-label="Vue du planning" className="card mx-auto flex max-w-sm rounded-full p-1">
      {VIEWS.map(([key, label]) => (
        <Link
          key={key}
          href={planningHref(key, day)}
          aria-current={key === view ? "page" : undefined}
          className={`flex-1 rounded-full py-1.5 text-center text-sm font-medium ${
            key === view ? "btn-accent" : "text-neutral-600"
          }`}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}

const ARROW = "rounded-full border border-neutral-300 px-4 py-1.5 text-sm active:bg-neutral-100";

export function PeriodHeader({
  view,
  title,
  previous,
  next,
  showToday,
  unit,
}: {
  view: View;
  title: string;
  previous: Date;
  next: Date;
  showToday: boolean;
  unit: string;
}) {
  return (
    <div className="flex items-center justify-between">
      <Link href={planningHref(view, previous)} aria-label={`${unit} précédent(e)`} className={ARROW}>
        ←
      </Link>
      <div className="text-center">
        <p className="text-sm font-medium first-letter:uppercase">{title}</p>
        {showToday && (
          <Link href={planningHref(view, new Date())} className="text-xs text-(--accent) underline">
            Revenir à aujourd&apos;hui
          </Link>
        )}
      </div>
      <Link href={planningHref(view, next)} aria-label={`${unit} suivant(e)`} className={ARROW}>
        →
      </Link>
    </div>
  );
}
