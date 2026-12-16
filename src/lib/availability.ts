import { addMinutes, isBefore, startOfDay } from "date-fns";
import { isDayBookable } from "@/lib/open-days";
import { prisma } from "@/lib/prisma";

const SLOT_STEP_MINUTES = 15;

type Busy = { start: Date; end: Date };

async function getBusyRanges(professionalId: string, dayStart: Date, dayEnd: Date): Promise<Busy[]> {
  const [blocks, appointments] = await Promise.all([
    prisma.availabilityBlock.findMany({
      where: { professionalId, startAt: { lt: dayEnd }, endAt: { gt: dayStart } },
    }),
    prisma.appointment.findMany({
      where: {
        professionalId,
        status: "CONFIRMED",
        startAt: { lt: dayEnd },
        endAt: { gt: dayStart },
      },
    }),
  ]);

  return [
    ...blocks.map((b) => ({ start: b.startAt, end: b.endAt })),
    ...appointments.map((a) => ({ start: a.startAt, end: a.endAt })),
  ];
}

function overlapsAny(start: Date, end: Date, busy: Busy[]) {
  return busy.some((b) => start < b.end && end > b.start);
}

export async function getAvailableSlots(professionalId: string, serviceId: string, date: Date) {
  const service = await prisma.service.findFirst({
    where: { id: serviceId, professionalId, active: true },
  });
  if (!service || !(await isDayBookable(professionalId, date))) return [];

  const weekday = date.getDay();
  const dayStart = startOfDay(date);
  const dayEnd = addMinutes(dayStart, 24 * 60);

  const [workingHours, busy] = await Promise.all([
    prisma.workingHour.findMany({ where: { professionalId, weekday } }),
    getBusyRanges(professionalId, dayStart, dayEnd),
  ]);

  const now = new Date();
  const slots: Date[] = [];

  for (const wh of workingHours) {
    let slotStart = addMinutes(dayStart, wh.startMinutes);
    const windowEnd = addMinutes(dayStart, wh.endMinutes);

    while (true) {
      const slotEnd = addMinutes(slotStart, service.durationMinutes);
      if (slotEnd > windowEnd) break;

      if (!isBefore(slotStart, now) && !overlapsAny(slotStart, slotEnd, busy)) {
        slots.push(slotStart);
      }
      slotStart = addMinutes(slotStart, SLOT_STEP_MINUTES);
    }
  }

  return slots.sort((a, b) => a.getTime() - b.getTime());
}

// Re-checked right before confirming a booking, to avoid two clients grabbing the same
// slot in a race condition between loading the page and submitting the form.
export async function isSlotStillFree(
  professionalId: string,
  serviceId: string,
  startAt: Date
) {
  const service = await prisma.service.findFirst({
    where: { id: serviceId, professionalId, active: true },
  });
  if (!service || !(await isDayBookable(professionalId, startAt))) return false;

  const endAt = addMinutes(startAt, service.durationMinutes);
  const dayStart = startOfDay(startAt);
  const dayEnd = addMinutes(dayStart, 24 * 60);

  const weekday = startAt.getDay();
  const workingHours = await prisma.workingHour.findMany({
    where: { professionalId, weekday },
  });
  const fitsWorkingHours = workingHours.some((wh) => {
    const windowStart = addMinutes(dayStart, wh.startMinutes);
    const windowEnd = addMinutes(dayStart, wh.endMinutes);
    return startAt >= windowStart && endAt <= windowEnd;
  });
  if (!fitsWorkingHours) return false;

  const busy = await getBusyRanges(professionalId, dayStart, dayEnd);
  return !overlapsAny(startAt, endAt, busy) && !isBefore(startAt, new Date());
}
