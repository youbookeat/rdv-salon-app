import { format } from "date-fns";
import { lastBookableDay } from "@/lib/open-days";
import { prisma } from "@/lib/prisma";
import { changePeriod, setBookingMonths, setOnlyOpenDays } from "./open-actions";

const FIELD = "w-full min-w-0 rounded-xl border border-neutral-300 px-3 py-2";
const SECONDARY = "rounded-xl border border-neutral-300 px-3 py-2 text-sm font-medium text-neutral-700";

type Professional = { id: string; onlyOpenDays: boolean; bookingMonths: number };

export async function OpenCard({ professional }: { professional: Professional }) {
  const last = new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(lastBookableDay(professional.bookingMonths));

  return (
    <>
      <section className="card space-y-2 rounded-2xl p-4">
        <p className="text-sm font-medium">Réservation à l&apos;avance</p>
        <p className="text-xs text-neutral-500">
          Tes clientes peuvent réserver jusqu&apos;au {last}. Cette date avance d&apos;elle-même
          chaque jour.
        </p>
        <form action={setBookingMonths} className="flex gap-2">
          <select
            // Remounts after saving, so the list shows the stored value.
            key={professional.bookingMonths}
            name="bookingMonths"
            defaultValue={professional.bookingMonths}
            aria-label="Nombre de mois à l'avance"
            className={FIELD}
          >
            {[1, 2, 3, 6, 12].map((months) => (
              <option key={months} value={months}>
                {months} mois à l&apos;avance
              </option>
            ))}
          </select>
          <button type="submit" className={SECONDARY}>
            Enregistrer
          </button>
        </form>
      </section>

      <OpenDates professional={professional} />
    </>
  );
}

async function OpenDates({ professional }: { professional: Professional }) {
  if (!professional.onlyOpenDays) {
    return (
      <section className="card space-y-2 rounded-2xl p-4">
        <p className="text-sm font-medium">Mes dates ouvertes</p>
        <p className="text-xs text-neutral-500">
          Aujourd&apos;hui toutes les dates sont ouvertes, selon tes horaires. Tu peux n&apos;ouvrir
          que certaines périodes : tout le reste sera grisé.
        </p>
        <form action={setOnlyOpenDays.bind(null, true)}>
          <button
            type="submit"
            className="btn-accent w-full rounded-xl px-4 py-2.5 text-sm font-medium"
          >
            Choisir moi-même mes dates ouvertes
          </button>
        </form>
      </section>
    );
  }

  const today = format(new Date(), "yyyy-MM-dd");
  const upcoming = await prisma.openDay.count({
    where: { professionalId: professional.id, day: { gte: today } },
  });

  return (
    <section className="card space-y-3 rounded-2xl p-4">
      <div>
        <p className="text-sm font-medium">Mes dates ouvertes</p>
        <p className="text-xs text-neutral-500">
          Tes clientes ne réservent que sur ces dates, aux heures de l&apos;onglet Horaires.{" "}
          {upcoming === 0
            ? "Aucune date ouverte : personne ne peut réserver pour l'instant."
            : `${upcoming} jour(s) ouvert(s) à venir.`}
        </p>
      </div>
      <form action={changePeriod} className="space-y-2">
        <div className="grid grid-cols-2 gap-2">
          <label className="min-w-0 text-xs text-neutral-500">
            Du
            <input type="date" name="from" required min={today} className={FIELD} />
          </label>
          <label className="min-w-0 text-xs text-neutral-500">
            Au
            <input type="date" name="to" required min={today} className={FIELD} />
          </label>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="submit"
            name="intent"
            value="open"
            className="btn-accent rounded-xl px-3 py-2.5 text-sm font-medium"
          >
            Ouvrir
          </button>
          <button type="submit" name="intent" value="close" className={SECONDARY}>
            Fermer
          </button>
        </div>
      </form>
      <form action={setOnlyOpenDays.bind(null, false)}>
        <button type="submit" className="text-xs text-neutral-500 underline">
          Revenir à toutes les dates ouvertes
        </button>
      </form>
    </section>
  );
}
