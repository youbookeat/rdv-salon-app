import { prisma } from "@/lib/prisma";
import { minutesToHHMM, WEEKDAY_LABELS, formatDateTimeLong } from "@/lib/format";
import { requireProfessional } from "../actions.shared";
import { setWorkingHours, addBlock, deleteBlock } from "../actions";
import { ConfirmButton } from "@/components/confirm-button";

export default async function HoursPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const { saved, error } = await searchParams;
  const professional = await requireProfessional();

  const [workingHours, blocks] = await Promise.all([
    prisma.workingHour.findMany({ where: { professionalId: professional.id }, orderBy: { startMinutes: "asc" } }),
    prisma.availabilityBlock.findMany({
      where: { professionalId: professional.id, endAt: { gte: new Date() } },
      orderBy: { startAt: "asc" },
    }),
  ]);


  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-lg font-semibold">Mes horaires</h1>
        <p className="text-sm text-neutral-500">
          Définis tes horaires habituels, puis bloque les dates ou créneaux exceptionnels
          (congés, pause déjeuner, rendez-vous perso...).
        </p>
      </div>

      <form action={setWorkingHours} className="space-y-3 rounded-xl border border-neutral-200 bg-white p-4">
        <p className="text-sm font-medium">Horaires habituels</p>
        {WEEKDAY_LABELS.map((label, weekday) => {
          const ranges = workingHours.filter((wh) => wh.weekday === weekday);
          const first = ranges[0];
          const last = ranges[ranges.length - 1];
          const pause = ranges.length > 1;
          return (
            <div key={weekday} className="space-y-1.5 border-b border-neutral-100 pb-2 last:border-0">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-neutral-700">{label}</span>
                <label className="flex items-center gap-1.5 text-xs text-neutral-500">
                  <input
                    type="checkbox"
                    name={`closed-${weekday}`}
                    defaultChecked={!first}
                    className="h-4 w-4"
                  />
                  Fermé
                </label>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="time"
                  name={`start-${weekday}`}
                  defaultValue={first ? minutesToHHMM(first.startMinutes) : "09:00"}
                  className="min-w-0 flex-1 rounded-lg border border-neutral-300 px-2 py-1.5 text-sm"
                />
                <span className="text-neutral-400">–</span>
                <input
                  type="time"
                  name={`end-${weekday}`}
                  defaultValue={last ? minutesToHHMM(last.endMinutes) : "19:00"}
                  className="min-w-0 flex-1 rounded-lg border border-neutral-300 px-2 py-1.5 text-sm"
                />
              </div>
              <div className="flex items-center gap-2">
                <span className="w-12 shrink-0 text-xs text-neutral-500">Pause</span>
                <input
                  type="time"
                  name={`pauseStart-${weekday}`}
                  aria-label={`Début de pause ${label}`}
                  defaultValue={pause ? minutesToHHMM(first.endMinutes) : ""}
                  className="min-w-0 flex-1 rounded-lg border border-neutral-300 px-2 py-1.5 text-sm"
                />
                <span className="text-neutral-400">–</span>
                <input
                  type="time"
                  name={`pauseEnd-${weekday}`}
                  aria-label={`Fin de pause ${label}`}
                  defaultValue={pause ? minutesToHHMM(ranges[1].startMinutes) : ""}
                  className="min-w-0 flex-1 rounded-lg border border-neutral-300 px-2 py-1.5 text-sm"
                />
              </div>
            </div>
          );
        })}
        {saved && <p role="status" className="text-sm text-green-700">Horaires enregistrés.</p>}
        {error && (
          <p role="alert" className="text-sm text-red-600">
            Horaires non enregistrés : vérifie que la fin est après le début et que la pause est dans
            la journée.
          </p>
        )}
        <button
          type="submit"
          className="w-full rounded-xl bg-(--accent) px-4 py-2.5 text-sm font-medium text-white active:scale-[0.98]"
        >
          Enregistrer les horaires
        </button>
      </form>

      <form action={addBlock} className="space-y-3 rounded-xl border border-neutral-200 bg-white p-4">
        <p className="text-sm font-medium">Bloquer une période</p>
        <div className="grid grid-cols-1 gap-2">
          <label className="text-xs text-neutral-500">Du</label>
          <input
            type="datetime-local"
            name="startAt"
            required
            className="rounded-xl border border-neutral-300 px-3 py-2.5"
          />
          <label className="text-xs text-neutral-500">Au</label>
          <input
            type="datetime-local"
            name="endAt"
            required
            className="rounded-xl border border-neutral-300 px-3 py-2.5"
          />
        </div>
        <input
          name="reason"
          placeholder="Raison (optionnel)"
          className="w-full rounded-xl border border-neutral-300 px-3 py-2.5"
        />
        <button
          type="submit"
          className="w-full rounded-xl bg-neutral-900 px-4 py-2.5 text-sm font-medium text-white active:scale-[0.98]"
        >
          Bloquer cette période
        </button>
      </form>

      <div className="space-y-2">
        <p className="text-sm font-medium text-neutral-700">Périodes bloquées à venir</p>
        {blocks.length === 0 && (
          <p className="text-sm text-neutral-400">Aucune période bloquée pour le moment.</p>
        )}
        <ul className="space-y-2">
          {blocks.map((block) => (
            <li
              key={block.id}
              className="flex items-center justify-between rounded-xl border border-neutral-200 bg-white p-3"
            >
              <div>
                <p className="text-sm font-medium">
                  {formatDateTimeLong(block.startAt)} → {formatDateTimeLong(block.endAt)}
                </p>
                {block.reason && <p className="text-xs text-neutral-500">{block.reason}</p>}
              </div>
              <form action={deleteBlock.bind(null, block.id)}>
                <ConfirmButton
                  question="Supprimer cette période bloquée ?"
                  className="text-xs font-medium text-red-600 active:text-red-800"
                >
                  Supprimer
                </ConfirmButton>
              </form>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
