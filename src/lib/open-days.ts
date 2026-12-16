import { addDays, format, startOfDay } from "date-fns";
import { prisma } from "@/lib/prisma";

const key = (date: Date) => format(date, "yyyy-MM-dd");

const atMinutes = (day: Date, minutes: number) =>
  new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, minutes);

type Professional = { id: string; onlyOpenDays: boolean };

export async function isDayOpen(professionalId: string, date: Date) {
  const professional = await prisma.professional.findUnique({
    where: { id: professionalId },
    select: { onlyOpenDays: true },
  });
  if (!professional) return false;
  if (!professional.onlyOpenDays) return true;
  const open = await prisma.openDay.findUnique({
    where: { professionalId_day: { professionalId, day: key(date) } },
  });
  return open !== null;
}

// Tells which days are greyed out between two dates: not opened, closed in the weekly hours,
// or entirely covered by a blocked period.
export async function closedDayChecker(professional: Professional, from: Date, to: Date) {
  const [workingHours, blocks, openDays] = await Promise.all([
    prisma.workingHour.findMany({ where: { professionalId: professional.id } }),
    prisma.availabilityBlock.findMany({
      where: {
        professionalId: professional.id,
        startAt: { lt: addDays(to, 1) },
        endAt: { gt: from },
      },
    }),
    professional.onlyOpenDays
      ? prisma.openDay.findMany({
          where: { professionalId: professional.id, day: { gte: key(from), lte: key(to) } },
        })
      : [],
  ]);
  const opened = new Set(openDays.map((d) => d.day));

  return (date: Date) => {
    if (professional.onlyOpenDays && !opened.has(key(date))) return true;
    return workingHours
      .filter((range) => range.weekday === date.getDay())
      .every((range) =>
        blocks.some(
          (block) =>
            block.startAt <= atMinutes(date, range.startMinutes) &&
            block.endAt >= atMinutes(date, range.endMinutes)
        )
      );
  };
}

// The dates a client can pick, or null when the usual rolling window applies.
export async function bookableDays(professional: Professional) {
  if (!professional.onlyOpenDays) return null;
  const today = startOfDay(new Date());
  const last = addDays(today, 365);
  const isClosed = await closedDayChecker(professional, today, last);
  const days: string[] = [];
  for (let d = today; d <= last; d = addDays(d, 1)) {
    if (!isClosed(d)) days.push(key(d));
  }
  return days;
}
