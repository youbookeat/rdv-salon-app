import Link from "next/link";
import { addDays, isValid, parseISO, startOfDay, startOfWeek } from "date-fns";
import { ConfirmButton } from "@/components/confirm-button";
import { isDayOpen, lastBookableDay } from "@/lib/open-days";
import { prisma } from "@/lib/prisma";
import { formatDayLabel, formatPrice, formatTime, formatWeekdayShort } from "@/lib/format";
import { requireProfessional } from "./actions.shared";
import { cancelAppointmentByProfessional } from "./actions";
import { ViewSwitch, dateKey } from "./calendar";
import { MonthView } from "./month-view";
import { setDayOpen } from "./open-actions";
import { YearView } from "./year-view";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string; vue?: string }>;
}) {
  const professional = await requireProfessional();
  const { date: dateParam, vue } = await searchParams;

  const requested = dateParam ? parseISO(dateParam) : new Date();
  const day = startOfDay(isValid(requested) ? requested : new Date());

  if (vue === "mois" || vue === "annee") {
    const PeriodView = vue === "mois" ? MonthView : YearView;
    return (
      // data-wide lets the layout give the calendar more room on large screens.
      <div data-wide className="space-y-4">
        <ViewSwitch view={vue} day={day} />
        <PeriodView professional={professional} day={day} />
      </div>
    );
  }

  const nextDay = addDays(day, 1);
  const isOpen = await isDayOpen(professional, day);
  const tooFar = day > lastBookableDay(professional.bookingMonths);
  const prevKey = dateKey(addDays(day, -1));
  const nextKey = dateKey(addDays(day, 1));
  const todayKey = dateKey(new Date());

  const monday = startOfWeek(day, { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(monday, i));
  const weekAppointments = await prisma.appointment.findMany({
    where: {
      professionalId: professional.id,
      status: "CONFIRMED",
      startAt: { gte: monday, lt: addDays(monday, 7) },
    },
    select: { startAt: true },
  });
  const countByDay = new Map<string, number>();
  for (const { startAt } of weekAppointments) {
    countByDay.set(dateKey(startAt), (countByDay.get(dateKey(startAt)) ?? 0) + 1);
  }

  const appointments = await prisma.appointment.findMany({
    where: {
      professionalId: professional.id,
      status: "CONFIRMED",
      startAt: { gte: day, lt: nextDay },
    },
    include: { client: true, service: true },
    orderBy: { startAt: "asc" },
  });

  return (
    <div className="space-y-4">
      <ViewSwitch view="jour" day={day} />

      <div className="flex items-center justify-between">
        <Link
          href={`/dashboard?date=${prevKey}`}
          className="rounded-full border border-neutral-300 px-3 py-1.5 text-sm active:bg-neutral-100"
        >
          ← Veille
        </Link>
        <div className="text-center">
          <p className="text-sm font-medium capitalize">{formatDayLabel(day)}</p>
          {dateKey(day) !== todayKey && (
            <Link href={`/dashboard?date=${todayKey}`} className="text-xs text-(--accent) underline">
              Revenir à aujourd&apos;hui
            </Link>
          )}
        </div>
        <Link
          href={`/dashboard?date=${nextKey}`}
          className="rounded-full border border-neutral-300 px-3 py-1.5 text-sm active:bg-neutral-100"
        >
          Lendemain →
        </Link>
      </div>

      <div className="grid grid-cols-7 gap-1">
        {weekDays.map((d) => {
          const key = dateKey(d);
          const selected = key === dateKey(day);
          const count = countByDay.get(key) ?? 0;
          return (
            <Link
              key={key}
              href={`/dashboard?date=${key}`}
              aria-label={`${formatDayLabel(d)} : ${count} rendez-vous`}
              className={`flex flex-col items-center rounded-lg border py-1.5 ${
                selected ? "border-(--accent) bg-(--accent)/10" : "border-neutral-200 bg-white"
              }`}
            >
              <span className="text-[10px] uppercase text-neutral-400">
                {formatWeekdayShort(d)}
              </span>
              <span className="text-sm font-medium">{d.getDate()}</span>
              <span
                className={`text-[10px] ${count ? "font-semibold text-(--accent)" : "text-transparent"}`}
              >
                {count}
              </span>
            </Link>
          );
        })}
      </div>

      {tooFar && (
        <p className="text-center text-xs text-neutral-500">
          Au-delà de {professional.bookingMonths} mois : pas encore réservable en ligne.
        </p>
      )}

      {professional.onlyOpenDays && (
        <div className="card flex items-center justify-between gap-3 rounded-2xl p-3">
          <p className="text-sm">
            {isOpen ? "Ouvert à la réservation" : "Fermé à la réservation"}
          </p>
          <form action={setDayOpen.bind(null, dateKey(day), !isOpen)}>
            <button
              type="submit"
              className="rounded-full border border-neutral-300 px-3 py-1.5 text-sm font-medium active:bg-neutral-100"
            >
              {isOpen ? "Fermer ce jour" : "Ouvrir ce jour"}
            </button>
          </form>
        </div>
      )}

      <Link
        href={`/dashboard/new-appointment?date=${dateKey(day)}`}
        className="block w-full rounded-xl btn-accent px-4 py-3 text-center text-sm font-medium text-white active:scale-[0.98]"
      >
        + Ajouter un rendez-vous
      </Link>

      {appointments.length === 0 ? (
        <p className="pt-6 text-center text-sm text-neutral-500">
          Aucun rendez-vous ce jour-là.
        </p>
      ) : (
        <ul className="space-y-2">
          {appointments.map((appt) => (
            <li key={appt.id} className="card rounded-2xl p-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold">
                    {formatTime(appt.startAt)} – {formatTime(appt.endAt)}
                  </p>
                  <p className="text-sm text-neutral-700">{appt.service.name}</p>
                  <p className="text-xs text-neutral-500">
                    {appt.client.firstName} {appt.client.lastName} · {appt.client.phone}
                  </p>
                  <p className="text-xs text-neutral-400">{formatPrice(appt.service.price)}</p>
                  {appt.comment && (
                    <p className="badge-accent mt-2 rounded-lg px-2 py-1 text-sm break-words whitespace-pre-line">
                      {appt.comment}
                    </p>
                  )}
                </div>
                <form action={cancelAppointmentByProfessional.bind(null, appt.id)}>
                  <ConfirmButton
                    question={`Annuler le rendez-vous de ${appt.client.firstName} ?`}
                    className="text-xs font-medium text-red-600 active:text-red-800"
                  >
                    Annuler
                  </ConfirmButton>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
