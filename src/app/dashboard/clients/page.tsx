import { prisma } from "@/lib/prisma";
import { requireProfessional } from "../actions.shared";
import { addClient, removeClient, restoreClient } from "../actions";
import { ConfirmButton } from "@/components/confirm-button";
import { ShareLink } from "./share-link";

export default async function ClientsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const professional = await requireProfessional();

  const clients = await prisma.client.findMany({
    where: { professionalId: professional.id },
    orderBy: [{ status: "asc" }, { firstName: "asc" }],
  });

  const active = clients.filter((c) => c.status === "ACTIVE");
  const removed = clients.filter((c) => c.status === "REMOVED");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-lg font-semibold">Mes clientes</h1>
        <p className="text-sm text-neutral-500">
          Seules les clientes ajoutées ici peuvent réserver en ligne, avec leur numéro de
          téléphone. Tu peux en bloquer une à tout moment.
        </p>
      </div>

      {error && (
        <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
          {error === "blocked"
            ? "Ce numéro est bloqué. Débloque la cliente en bas de page si tu veux l'accepter."
            : "Entre un prénom et un numéro de téléphone complet."}
        </p>
      )}

      <form action={addClient} className="space-y-3 rounded-xl border border-neutral-200 bg-white p-4">
        <p className="text-sm font-medium">Ajouter une cliente</p>
        <div className="grid grid-cols-2 gap-2">
          <input
            name="firstName"
            placeholder="Prénom"
            required
            className="rounded-xl border border-neutral-300 px-3 py-2.5"
          />
          <input
            name="lastName"
            placeholder="Nom"
            className="rounded-xl border border-neutral-300 px-3 py-2.5"
          />
        </div>
        <input
          name="phone"
          placeholder="Téléphone"
          required
          className="w-full rounded-xl border border-neutral-300 px-3 py-2.5"
        />
        <input
          name="email"
          type="email"
          placeholder="Email (pour recevoir le lien)"
          className="w-full rounded-xl border border-neutral-300 px-3 py-2.5"
        />
        <button
          type="submit"
          className="w-full rounded-xl bg-(--accent) px-4 py-2.5 text-sm font-medium text-white active:scale-[0.98]"
        >
          Ajouter et générer son lien
        </button>
      </form>

      <div className="space-y-2">
        <p className="text-sm font-medium text-neutral-700">Clientes actives ({active.length})</p>
        {active.length === 0 && <p className="text-sm text-neutral-400">Aucune cliente pour le moment.</p>}
        <ul className="space-y-2">
          {active.map((client) => (
            <li key={client.id} className="rounded-xl border border-neutral-200 bg-white p-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-medium">
                    {client.firstName} {client.lastName}
                  </p>
                  <p className="text-xs text-neutral-500">{client.phone}</p>
                </div>
                <form action={removeClient.bind(null, client.id)}>
                  <ConfirmButton
                    question={`Bloquer ${client.firstName} ? Elle ne pourra plus réserver. Ses rendez-vous déjà pris restent au planning.`}
                    className="text-xs font-medium text-red-600 active:text-red-800"
                  >
                    Bloquer
                  </ConfirmButton>
                </form>
              </div>
              <ShareLink
                token={client.token}
                firstName={client.firstName}
                phone={client.phone}
                businessName={professional.businessName}
              />
            </li>
          ))}
        </ul>
      </div>

      {removed.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-medium text-neutral-700">Clientes bloquées ({removed.length})</p>
          <ul className="space-y-2">
            {removed.map((client) => (
              <li
                key={client.id}
                className="flex items-center justify-between rounded-xl border border-neutral-200 bg-neutral-50 p-3"
              >
                <div>
                  <p className="text-sm font-medium text-neutral-500">
                    {client.firstName} {client.lastName}
                  </p>
                  <p className="text-xs text-neutral-400">{client.phone}</p>
                </div>
                <form action={restoreClient.bind(null, client.id)}>
                  <button type="submit" className="text-xs font-medium text-(--accent)">
                    Débloquer
                  </button>
                </form>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
