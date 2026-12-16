import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/format";
import { requireProfessional } from "../actions.shared";
import { createService, toggleServiceActive, updateService } from "../actions";

export default async function ServicesPage() {
  const professional = await requireProfessional();

  const services = await prisma.service.findMany({
    where: { professionalId: professional.id },
    orderBy: { name: "asc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-lg font-semibold">Mes prestations</h1>
        <p className="text-sm text-neutral-500">Durée et prix de chaque prestation proposée.</p>
      </div>

      <form action={createService} className="space-y-3 rounded-xl border border-neutral-200 bg-white p-4">
        <p className="text-sm font-medium">Nouvelle prestation</p>
        <input
          name="name"
          placeholder="Nom (ex: Pose gel)"
          required
          className="w-full rounded-xl border border-neutral-300 px-3 py-2.5"
        />
        <div className="grid grid-cols-2 gap-2">
          <input
            name="durationMinutes"
            type="number"
            min={5}
            step={5}
            placeholder="Durée (min)"
            required
            className="rounded-xl border border-neutral-300 px-3 py-2.5"
          />
          <input
            name="price"
            type="number"
            min={0}
            step={0.5}
            placeholder="Prix (€)"
            required
            className="rounded-xl border border-neutral-300 px-3 py-2.5"
          />
        </div>
        <button
          type="submit"
          className="w-full rounded-xl bg-(--accent) px-4 py-2.5 text-sm font-medium text-white active:scale-[0.98]"
        >
          Ajouter la prestation
        </button>
      </form>

      <ul className="space-y-2">
        {services.map((service) => (
          <li
            key={service.id}
            className={`rounded-xl border p-3 ${
              service.active ? "border-neutral-200 bg-white" : "border-neutral-200 bg-neutral-50"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className={`text-sm font-medium ${!service.active && "text-neutral-400"}`}>
                  {service.name}
                </p>
                <p className="text-xs text-neutral-500">
                  {service.durationMinutes} min · {formatPrice(service.price)}
                </p>
              </div>
              <form action={toggleServiceActive.bind(null, service.id)}>
                <button type="submit" className="text-xs font-medium text-(--accent)">
                  {service.active ? "Désactiver" : "Réactiver"}
                </button>
              </form>
            </div>
            <details className="mt-2">
              <summary className="cursor-pointer text-xs font-medium text-neutral-500">
                Modifier
              </summary>
              <form
                key={`${service.name}-${service.durationMinutes}-${service.price}`}
                action={updateService.bind(null, service.id)}
                className="mt-2 space-y-2"
              >
                <input
                  name="name"
                  aria-label="Nom"
                  defaultValue={service.name}
                  required
                  className="w-full rounded-xl border border-neutral-300 px-3 py-2"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    name="durationMinutes"
                    type="number"
                    min={5}
                    step={5}
                    aria-label="Durée (min)"
                    defaultValue={service.durationMinutes}
                    required
                    className="min-w-0 rounded-xl border border-neutral-300 px-3 py-2"
                  />
                  <input
                    name="price"
                    type="number"
                    min={0}
                    step={0.5}
                    aria-label="Prix (€)"
                    defaultValue={service.price}
                    required
                    className="min-w-0 rounded-xl border border-neutral-300 px-3 py-2"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full rounded-xl bg-neutral-900 py-2 text-sm font-medium text-white"
                >
                  Enregistrer
                </button>
              </form>
            </details>
          </li>
        ))}
        {services.length === 0 && (
          <p className="text-sm text-neutral-400">Aucune prestation pour le moment.</p>
        )}
      </ul>
    </div>
  );
}
