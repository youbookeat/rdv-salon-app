import Link from "next/link";
import { addYears, endOfYear, getDaysInMonth, isSameYear, startOfYear } from "date-fns";
import { closedDayChecker } from "@/lib/open-days";
import { prisma } from "@/lib/prisma";
import { PeriodHeader, dateKey, planningHref } from "./calendar";
import { OpenCard } from "./open-card";

const INITIALS = ["L", "M", "M", "J", "V", "S", "D"];

function shade(count: number, closed: boolean) {
  if (count >= 6) return "btn-accent font-semibold";
  if (count >= 3) return "bg-(--accent)/45 font-semibold";
  if (count >= 1) return "bg-(--accent)/20 font-semibold";
  return closed ? "bg-neutral-200 text-neutral-400" : "font-medium text-neutral-900";
}

export async function YearView({
  professional,
  day,
}: {
  professional: { id: string; onlyOpenDays: boolean; bookingMonths: number };
  day: Date;
}) {
  const professionalId = professional.id;
  const start = startOfYear(day);
  const [appointments, isClosed] = await Promise.all([
    prisma.appointment.findMany({
      where: {
        professionalId,
        status: "CONFIRMED",
        startAt: { gte: start, lt: addYears(start, 1) },
      },
      select: { startAt: true },
    }),
    closedDayChecker(professional, start, endOfYear(day)),
  ]);

  const byDay = new Map<string, number>();
  const byMonth = new Array<number>(12).fill(0);
  for (const { startAt } of appointments) {
    byDay.set(dateKey(startAt), (byDay.get(dateKey(startAt)) ?? 0) + 1);
    byMonth[startAt.getMonth()]++;
  }

  const year = day.getFullYear();
  const today = dateKey(new Date());
  const monthName = new Intl.DateTimeFormat("fr-FR", { month: "long" });

  return (
    <>
      <PeriodHeader
        view="annee"
        unit="Année"
        title={String(year)}
        previous={new Date(year - 1, 0, 1)}
        next={new Date(year + 1, 0, 1)}
        showToday={!isSameYear(day, new Date())}
      />

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
        {byMonth.map((total, month) => {
          const first = new Date(year, month, 1);
          const blanks = (first.getDay() + 6) % 7;
          return (
            <Link
              key={month}
              href={planningHref("mois", first)}
              aria-label={`${monthName.format(first)} : ${total} rendez-vous`}
              className="card block rounded-2xl p-2 active:scale-[0.98]"
            >
              <span className="mb-1 flex items-baseline justify-between gap-1">
                <span className="text-sm font-semibold first-letter:uppercase">
                  {monthName.format(first)}
                </span>
                {total > 0 && (
                  <span className="text-[10px] font-semibold text-(--accent)">{total} rdv</span>
                )}
              </span>
              <span className="grid grid-cols-7 text-center text-[9px] leading-4">
                {INITIALS.map((initial, i) => (
                  <span key={i} className="text-neutral-400">
                    {initial}
                  </span>
                ))}
                {Array.from({ length: blanks }, (_, i) => (
                  <span key={`blank-${i}`} />
                ))}
                {Array.from({ length: getDaysInMonth(first) }, (_, i) => {
                  const date = new Date(year, month, i + 1);
                  const key = dateKey(date);
                  return (
                    <span
                      key={key}
                      className={`rounded-full ${shade(byDay.get(key) ?? 0, isClosed(date))} ${
                        key === today ? "ring-1 ring-(--accent)" : ""
                      }`}
                    >
                      {i + 1}
                    </span>
                  );
                })}
              </span>
            </Link>
          );
        })}
      </div>

      <p className="text-center text-xs text-neutral-500">
        {appointments.length} rendez-vous en {year}. Les jours grisés sont fermés à la réservation,
        les jours colorés ont des rendez-vous. Touche un mois pour le voir en détail.
      </p>

      <OpenCard professional={professional} />
    </>
  );
}
