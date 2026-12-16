import { prisma } from "@/lib/prisma";
import { requireProfessional } from "../actions.shared";
import { addClient, removeClient } from "../actions";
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
    where: { professionalId: professional.id, status: "ACTIVE" },
    orderBy: { firstName: "asc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-lg font-semibold">Mes clientes</h1>
        <p className="text-sm text-neutral-500">
          Seules les clientes ajoutées ici peuvent réserver en ligne, avec leur numéro de
          téléphone.
        </p>
      </div>

      <section className="card rounded-2xl p-4">
        <p className="text-sm font-medium">Ma page de réservation</p>
        <p className="text-xs text-neutral-500">
          Envoie-la à tes clientes : elles réservent chez toi avec leur numéro.
        </p>
        <ShareLink slug={professional.slug} businessName={professional.businessName} />
      </section>

      {error && (
        <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
          {error === "exists"
            ? "Ce numéro est déjà dans tes clientes."
            : "Entre un prénom et un numéro de téléphone complet."}
        </p>
      )}

      <form action={addClient} className="space-y-3 card rounded-2xl p-4">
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
          placeholder="Email (facultatif)"
          className="w-full rounded-xl border border-neutral-300 px-3 py-2.5"
        />
        <button
          type="submit"
          className="w-full rounded-xl btn-accent px-4 py-2.5 text-sm font-medium text-white active:scale-[0.98]"
        >
          Ajouter la cliente
        </button>
      </form>

      <div className="space-y-2">
        <p className="text-sm font-medium text-neutral-700">Clientes ({clients.length})</p>
        {clients.length === 0 && <p className="text-sm text-neutral-400">Aucune cliente pour le moment.</p>}
        <ul className="space-y-2">
          {clients.map((client) => (
            <li key={client.id} className="card rounded-2xl p-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-medium">
                    {client.firstName} {client.lastName}
                  </p>
                  <p className="text-xs text-neutral-500">{client.phone}</p>
                </div>
                <form action={removeClient.bind(null, client.id)}>
                  <ConfirmButton
                    question={`Supprimer ${client.firstName} ? Elle ne pourra plus prendre rendez-vous. Ses rendez-vous déjà pris restent au planning.`}
                    className="text-xs font-medium text-red-600 active:text-red-800"
                  >
                    Supprimer
                  </ConfirmButton>
                </form>
              </div>
              <ShareLink
                slug={professional.slug}
                firstName={client.firstName}
                phone={client.phone}
                businessName={professional.businessName}
              />
            </li>
          ))}
        </ul>
      </div>

    </div>
  );
}
