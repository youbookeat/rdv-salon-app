"use client";

import { useEffect, useMemo, useState } from "react";
import { addMonths, format, getDaysInMonth, parseISO, startOfDay, startOfMonth } from "date-fns";
import { COMMENT_MAX } from "@/lib/comment";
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

const ARROW = "rounded-full border border-neutral-300 px-4 py-1.5 text-sm disabled:opacity-30";

function DatePicker({
  openDays,
  selected,
  onSelect,
}: {
  openDays: string[];
  selected: Date | null;
  onSelect: (date: Date) => void;
}) {
  const firstMonth = startOfMonth(parseISO(openDays[0]));
  const lastMonth = startOfMonth(parseISO(openDays[openDays.length - 1]));
  const [month, setMonth] = useState(firstMonth);
  const open = new Set(openDays);
  const blanks = (month.getDay() + 6) % 7;
  const title = new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric" }).format(month);

  return (
    <div className="card space-y-2 rounded-2xl p-3">
      <div className="flex items-center justify-between">
        <button
          type="button"
          aria-label="Mois précédent"
          disabled={month <= firstMonth}
          onClick={() => setMonth(addMonths(month, -1))}
          className={ARROW}
        >
          ←
        </button>
        <p className="text-sm font-semibold first-letter:uppercase">{title}</p>
        <button
          type="button"
          aria-label="Mois suivant"
          disabled={month >= lastMonth}
          onClick={() => setMonth(addMonths(month, 1))}
          className={ARROW}
        >
          →
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center">
        {["L", "M", "M", "J", "V", "S", "D"].map((initial, i) => (
          <span key={i} className="text-[10px] text-neutral-500">
            {initial}
          </span>
        ))}
        {Array.from({ length: blanks }, (_, i) => (
          <span key={`blank-${i}`} />
        ))}
        {Array.from({ length: getDaysInMonth(month) }, (_, i) => {
          const day = new Date(month.getFullYear(), month.getMonth(), i + 1);
          const active = selected?.getTime() === day.getTime();
          return (
            <button
              key={i}
              type="button"
              disabled={!open.has(format(day, "yyyy-MM-dd"))}
              aria-label={formatShortDay(day)}
              aria-pressed={active}
              onClick={() => onSelect(day)}
              className={`h-10 rounded-xl text-sm ${
                active
                  ? "btn-accent font-semibold"
                  : "border border-neutral-200 bg-white font-medium disabled:border-transparent disabled:bg-neutral-100 disabled:font-normal disabled:text-neutral-400"
              }`}
            >
              {i + 1}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function BookingWizard({
  token,
  services,
  openDays,
}: {
  token: string;
  services: Service[];
  openDays: string[];
}) {
  const [step, setStep] = useState<Step>("service");
  const [serviceId, setServiceId] = useState<string | null>(null);
  const [date, setDate] = useState<Date>(startOfDay(new Date()));
  const [slots, setSlots] = useState<string[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);

  const service = useMemo(() => services.find((s) => s.id === serviceId) ?? null, [services, serviceId]);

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
    const res = await bookAppointmentAction(token, serviceId, selectedSlot, comment);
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
    setComment("");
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
          {openDays.length === 0 ? (
            <p className="text-sm text-neutral-500">Aucune date ouverte pour le moment.</p>
          ) : (
            <DatePicker
              openDays={openDays}
              selected={step === "time" || step === "confirm" ? date : null}
              onSelect={(day) => {
                setDate(day);
                setStep("time");
              }}
            />
          )}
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

          <label className="block text-sm text-neutral-600">
            Un commentaire ? (facultatif)
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              maxLength={COMMENT_MAX}
              rows={3}
              placeholder="Ex : une précision, une envie, un petit retard possible..."
              className="mt-1 w-full rounded-xl border border-neutral-300 px-3 py-2.5 text-neutral-900"
            />
          </label>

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
