import Link from "next/link";
import { addDays, format, parseISO, startOfDay } from "date-fns";
import { prisma } from "@/lib/prisma";
import { formatDayLabel, formatPrice, formatTime } from "@/lib/format";
import { requireProfessional } from "./actions.shared";
import { cancelAppointmentByProfessional } from "./actions";

function dateKey(date: Date) {
  return format(date, "yyyy-MM-dd");
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string }>;
}) {
  const professional = await requireProfessional();
  const { date: dateParam } = await searchParams;

  const day = startOfDay(dateParam ? parseISO(dateParam) : new Date());
  const nextDay = addDays(day, 1);
  const prevKey = dateKey(addDays(day, -1));
  const nextKey = dateKey(addDays(day, 1));
  const todayKey = dateKey(new Date());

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

      <Link
        href={`/dashboard/new-appointment?date=${dateKey(day)}`}
        className="block w-full rounded-xl bg-(--accent) px-4 py-3 text-center text-sm font-medium text-white active:scale-[0.98]"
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
            <li key={appt.id} className="rounded-xl border border-neutral-200 bg-white p-3">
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
                </div>
                <form action={cancelAppointmentByProfessional.bind(null, appt.id)}>
                  <button type="submit" className="text-xs font-medium text-red-600 active:text-red-800">
                    Annuler
                  </button>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
