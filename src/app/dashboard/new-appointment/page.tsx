import Link from "next/link";
import { format } from "date-fns";
import { COMMENT_MAX } from "@/lib/comment";
import { prisma } from "@/lib/prisma";
import { requireProfessional } from "../actions.shared";
import { createManualAppointment } from "../actions";

export default async function NewAppointmentPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string; conflict?: string }>;
}) {
  const professional = await requireProfessional();
  const { date, conflict } = await searchParams;
  const defaultDate = date || format(new Date(), "yyyy-MM-dd");

  const [clients, services] = await Promise.all([
    prisma.client.findMany({
      where: { professionalId: professional.id, status: "ACTIVE" },
      orderBy: { firstName: "asc" },
    }),
    prisma.service.findMany({
      where: { professionalId: professional.id, active: true },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Link href={`/dashboard?date=${defaultDate}`} className="text-sm text-neutral-500">
          ← Retour
        </Link>
      </div>
      <h1 className="text-lg font-semibold">Ajouter un rendez-vous</h1>
      {conflict && (
        <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
          Ce créneau chevauche un autre rendez-vous. Choisis une autre heure.
        </p>
      )}

      {clients.length === 0 || services.length === 0 ? (
        <p className="text-sm text-neutral-500">
          Ajoute d&apos;abord au moins une cliente et une prestation avant de pouvoir créer un
          rendez-vous.
        </p>
      ) : (
        <form action={createManualAppointment} className="space-y-4">
          <input type="hidden" name="redirectDate" value={defaultDate} />

          <div>
            <label className="mb-1 block text-sm font-medium text-neutral-700">Cliente</label>
            <select
              name="clientId"
              required
              className="w-full rounded-xl border border-neutral-300 px-4 py-3"
            >
              {clients.map((client) => (
                <option key={client.id} value={client.id}>
                  {client.firstName} {client.lastName} — {client.phone}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-neutral-700">Prestation</label>
            <select
              name="serviceId"
              required
              className="w-full rounded-xl border border-neutral-300 px-4 py-3"
            >
              {services.map((service) => (
                <option key={service.id} value={service.id}>
                  {service.name} ({service.durationMinutes} min)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-neutral-700">Date et heure</label>
            <input
              type="datetime-local"
              name="startAt"
              required
              defaultValue={`${defaultDate}T10:00`}
              className="w-full rounded-xl border border-neutral-300 px-4 py-3"
            />
          </div>

          <div>
            <label htmlFor="comment" className="mb-1 block text-sm font-medium text-neutral-700">
              Commentaire (facultatif)
            </label>
            <textarea
              id="comment"
              name="comment"
              maxLength={COMMENT_MAX}
              rows={3}
              className="w-full rounded-xl border border-neutral-300 px-4 py-3"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-xl btn-accent px-4 py-3 text-center text-sm font-medium text-white active:scale-[0.98]"
          >
            Créer le rendez-vous
          </button>
        </form>
      )}
    </div>
  );
}
