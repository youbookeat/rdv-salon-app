"use client";

import { useEffect, useMemo, useState } from "react";
import { addDays, parseISO, startOfDay } from "date-fns";
import { formatPrice, formatShortDay, formatTime } from "@/lib/format";
import { bookAppointmentAction, getSlotsAction } from "./actions";

type Service = {
  id: string;
  name: string;
  durationMinutes: number;
  price: number;
};

function StepTitle({ number, children }: { number: number; children: string }) {
  return (
    <p className="flex items-center gap-2 pt-1 text-sm font-semibold text-neutral-700">
      <span className="badge-accent flex h-6 w-6 items-center justify-center rounded-full text-xs">
        {number}
      </span>
      {children}
    </p>
  );
}

type Step = "service" | "date" | "time" | "confirm" | "done";

const DAYS_AHEAD = 21;

export function BookingWizard({
  token,
  services,
  openDays,
}: {
  token: string;
  services: Service[];
  openDays: string[] | null;
}) {
  const [step, setStep] = useState<Step>("service");
  const [serviceId, setServiceId] = useState<string | null>(null);
  const [date, setDate] = useState<Date>(startOfDay(new Date()));
  const [slots, setSlots] = useState<string[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);

  const service = useMemo(() => services.find((s) => s.id === serviceId) ?? null, [services, serviceId]);

  const days = useMemo(
    () =>
      openDays
        ? openDays.map((day) => parseISO(day))
        : Array.from({ length: DAYS_AHEAD }, (_, i) => addDays(startOfDay(new Date()), i)),
    [openDays]
  );

  useEffect(() => {
    if (step !== "date" && step !== "time") return;
    if (!serviceId) return;

    let cancelled = false;
    setLoadingSlots(true);
    setSelectedSlot(null);

    getSlotsAction(token, serviceId, date.toISOString()).then((result) => {
      if (!cancelled) {
        setSlots(result);
        setLoadingSlots(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [token, serviceId, date, step]);

  async function handleConfirm() {
    if (!serviceId || !selectedSlot) return;
    setSubmitting(true);
    const res = await bookAppointmentAction(token, serviceId, selectedSlot);
    setSubmitting(false);
    setResult(res);
    if (res.ok) {
      setStep("done");
    }
  }

  function reset() {
    setStep("service");
    setServiceId(null);
    setSelectedSlot(null);
    setResult(null);
  }

  if (step === "done") {
    return (
      <div className="mx-5 rounded-2xl border border-neutral-200 bg-white p-6 text-center">
        <p className="text-2xl">✅</p>
        <p className="mt-2 text-base font-medium">{result?.message}</p>
        <button
          type="button"
          onClick={reset}
          className="mt-4 w-full rounded-xl btn-accent px-4 py-3 text-sm font-medium text-white active:scale-[0.98]"
        >
          Réserver un autre rendez-vous
        </button>
      </div>
    );
  }

  return (
    <div className="mx-5 space-y-4">
      {/* Step 1 — service */}
      <section className="space-y-2">
        <StepTitle number={1}>Choisis ta prestation</StepTitle>
        <div className="space-y-2">
          {services.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setServiceId(s.id);
                setStep("date");
              }}
              className={`flex w-full items-center justify-between gap-3 rounded-2xl p-4 text-left ${
                serviceId === s.id ? "border-2 border-(--accent) bg-(--accent)/5" : "card"
              }`}
            >
              <span>
                <span className="block text-sm font-semibold">{s.name}</span>
                <span className="block text-xs text-neutral-500">{s.durationMinutes} min</span>
              </span>
              <span className="badge-accent shrink-0 rounded-full px-3 py-1 text-sm font-semibold">
                {formatPrice(s.price)}
              </span>
            </button>
          ))}
          {services.length === 0 && (
            <p className="text-sm text-neutral-400">Aucune prestation disponible pour le moment.</p>
          )}
        </div>
      </section>

      {/* Step 2 — date */}
      {service && (
        <section className="space-y-2">
          <StepTitle number={2}>Choisis une date</StepTitle>
          {days.length === 0 && (
            <p className="text-sm text-neutral-500">Aucune date ouverte pour le moment.</p>
          )}
          <div className="flex gap-2 overflow-x-auto pb-1">
            {days.map((d) => {
              const active = d.getTime() === date.getTime();
              return (
                <button
                  key={d.toISOString()}
                  type="button"
                  onClick={() => {
                    setDate(d);
                    setStep("time");
                  }}
                  className={`w-16 shrink-0 rounded-2xl px-2 py-2.5 text-center text-xs capitalize ${
                    active ? "btn-accent font-semibold" : "card"
                  }`}
                >
                  {formatShortDay(d)}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Step 3 — time */}
      {service && (step === "time" || step === "confirm") && (
        <section className="space-y-2">
          <StepTitle number={3}>Choisis un créneau</StepTitle>
          {loadingSlots && <p className="text-sm text-neutral-400">Chargement des créneaux...</p>}
          {!loadingSlots && slots.length === 0 && (
            <p className="text-sm text-neutral-400">
              Aucun créneau disponible ce jour-là, essaie une autre date.
            </p>
          )}
          <div className="grid grid-cols-3 gap-2">
            {slots.map((slotISO) => {
              const active = selectedSlot === slotISO;
              return (
                <button
                  key={slotISO}
                  type="button"
                  onClick={() => {
                    setSelectedSlot(slotISO);
                    setStep("confirm");
                  }}
                  className={`rounded-xl py-2.5 text-sm font-medium ${
                    active ? "btn-accent" : "card"
                  }`}
                >
                  {formatTime(new Date(slotISO))}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Step 4 — confirm */}
      {service && selectedSlot && step === "confirm" && (
        <section className="space-y-3 card rounded-2xl p-4">
          <p className="text-sm font-medium">Récapitulatif</p>
          <p className="text-sm text-neutral-700">{service.name}</p>
          <p className="text-sm text-neutral-700">
            {new Intl.DateTimeFormat("fr-FR", {
              weekday: "long",
              day: "numeric",
              month: "long",
              hour: "2-digit",
              minute: "2-digit",
            }).format(new Date(selectedSlot))}
          </p>
          <p className="text-sm text-neutral-500">{formatPrice(service.price)}</p>

          {result && !result.ok && <p className="text-sm text-red-600">{result.message}</p>}

          <button
            type="button"
            onClick={handleConfirm}
            disabled={submitting}
            className="w-full rounded-xl btn-accent px-4 py-3 text-sm font-medium text-white active:scale-[0.98] disabled:opacity-60"
          >
            {submitting ? "Confirmation..." : "Confirmer le rendez-vous"}
          </button>
        </section>
      )}
    </div>
  );
}
