import Link from "next/link";
import {
  addDays,
  addMonths,
  endOfMonth,
  endOfWeek,
  isSameMonth,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import { formatDayLabel, formatTime } from "@/lib/format";
import { closedDayChecker } from "@/lib/open-days";
import { prisma } from "@/lib/prisma";
import { PeriodHeader, dateKey, planningHref } from "./calendar";
import { OpenCard } from "./open-card";

const WEEKDAYS = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];
const SHOWN_PER_DAY = 3;

export async function MonthView({
  professional,
  day,
}: {
  professional: { id: string; onlyOpenDays: boolean; bookingMonths: number };
  day: Date;
}) {
  const professionalId = professional.id;
  const gridStart = startOfWeek(startOfMonth(day), { weekStartsOn: 1 });
  const gridEnd = endOfWeek(endOfMonth(day), { weekStartsOn: 1 });
  const days: Date[] = [];
  for (let d = gridStart; d <= gridEnd; d = addDays(d, 1)) days.push(d);

  const range = { gte: gridStart, lte: gridEnd };
  const [appointments, isClosed] = await Promise.all([
    prisma.appointment.findMany({
      where: { professionalId, status: "CONFIRMED", startAt: range },
      include: { client: true },
      orderBy: { startAt: "asc" },
    }),
    closedDayChecker(professional, gridStart, gridEnd),
  ]);

  const byDay = new Map<string, typeof appointments>();
  for (const appt of appointments) {
    const key = dateKey(appt.startAt);
    byDay.set(key, [...(byDay.get(key) ?? []), appt]);
  }

  const total = appointments.filter((a) => isSameMonth(a.startAt, day)).length;
  const today = dateKey(new Date());
  const title = new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric" }).format(day);

  return (
    <>
      <PeriodHeader
        view="mois"
        unit="Mois"
        title={title}
        previous={startOfMonth(addMonths(day, -1))}
        next={startOfMonth(addMonths(day, 1))}
        showToday={!isSameMonth(day, new Date())}
      />

      <div className="card overflow-hidden rounded-2xl">
        <div className="grid grid-cols-7 border-b border-neutral-200">
          {WEEKDAYS.map((label) => (
            <span key={label} className="py-2 text-center text-[10px] uppercase text-neutral-500">
              {label}
            </span>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-px bg-neutral-200">
          {days.map((d) => {
            const key = dateKey(d);
            const list = byDay.get(key) ?? [];
            return (
              <Link
                key={key}
                href={planningHref("jour", d)}
                aria-label={`${formatDayLabel(d)} : ${list.length} rendez-vous`}
                className={`flex min-h-20 min-w-0 flex-col gap-0.5 p-0.5 sm:min-h-24 sm:p-1 ${
                  isClosed(d) ? "bg-neutral-200" : "bg-white"
                }`}
              >
                <span
                  className={`flex h-6 w-6 items-center justify-center self-center rounded-full text-xs font-medium ${
                    key === today ? "btn-accent" : isSameMonth(d, day) ? "" : "text-neutral-400"
                  }`}
                >
                  {d.getDate()}
                </span>
                {list.slice(0, SHOWN_PER_DAY).map((appt) => (
                  <span
                    key={appt.id}
                    className="badge-accent truncate rounded text-center text-[10px] leading-4 sm:px-1 sm:text-left"
                  >
                    {formatTime(appt.startAt)}
                    <span className="hidden sm:inline"> {appt.client.firstName}</span>
                  </span>
                ))}
                {list.length > SHOWN_PER_DAY && (
                  <span className="text-center text-[10px] font-semibold text-(--accent)">
                    +{list.length - SHOWN_PER_DAY}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      </div>

      <p className="text-center text-xs text-neutral-500">
        {total} rendez-vous ce mois-ci. Les jours grisés sont fermés à la réservation. Touche un
        jour pour voir le détail{professional.onlyOpenDays && ", l'ouvrir ou le fermer"}.
      </p>

      <OpenCard professional={professional} />
    </>
  );
}
