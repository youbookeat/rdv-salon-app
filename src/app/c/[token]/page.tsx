import { prisma } from "@/lib/prisma";
import { getActiveClientByToken } from "@/lib/client-access";
import { formatDateTimeLong, formatPrice } from "@/lib/format";
import { ConfirmButton } from "@/components/confirm-button";
import { RememberLink } from "@/components/saved-links";
import { BookingWizard } from "./booking-wizard";
import { cancelOwnAppointmentAction } from "./actions";

export default async function ClientBookingPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const client = await getActiveClientByToken(token);

  if (!client) {
    return (
      <div className="flex min-h-screen items-center justify-center px-6 text-center">
        <p className="text-sm text-neutral-500">
          Ce lien n&apos;est plus valide. Contacte directement ton professionnel pour en obtenir
          un nouveau.
        </p>
      </div>
    );
  }

  const [services, upcoming] = await Promise.all([
    prisma.service.findMany({
      where: { professionalId: client.professionalId, active: true },
      orderBy: { name: "asc" },
    }),
    prisma.appointment.findMany({
      where: { clientId: client.id, status: "CONFIRMED", startAt: { gte: new Date() } },
      include: { service: true },
      orderBy: { startAt: "asc" },
    }),
  ]);

  return (
    <div
      className="min-h-screen pb-10"
      style={{ "--accent": client.professional.accentColor } as React.CSSProperties}
    >
      <RememberLink token={token} businessName={client.professional.businessName} />
      <header className="px-5 pt-8 pb-4 text-center">
        <p className="text-xs uppercase tracking-wide text-neutral-400">
          {client.professional.businessName}
        </p>
        <h1 className="text-xl font-semibold">Bonjour {client.firstName} 👋</h1>
        <p className="text-sm text-neutral-500">Réserve ton prochain rendez-vous</p>
      </header>

      {upcoming.length > 0 && (
        <section className="mx-5 mb-6 space-y-2">
          <p className="text-sm font-medium text-neutral-700">Tes rendez-vous à venir</p>
          <ul className="space-y-2">
            {upcoming.map((appt) => (
              <li key={appt.id} className="rounded-xl border border-neutral-200 bg-white p-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium">{appt.service.name}</p>
                    <p className="text-xs text-neutral-500">{formatDateTimeLong(appt.startAt)}</p>
                    <p className="text-xs text-neutral-400">{formatPrice(appt.service.price)}</p>
                  </div>
                  <form action={cancelOwnAppointmentAction.bind(null, token, appt.id)}>
                    <ConfirmButton
                      question="Annuler ce rendez-vous ?"
                      className="text-xs font-medium text-red-600"
                    >
                      Annuler
                    </ConfirmButton>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <BookingWizard token={token} services={services} />
    </div>
  );
}
