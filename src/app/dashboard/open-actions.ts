"use server";

import { addDays, format, isValid, parseISO } from "date-fns";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireProfessional } from "./actions.shared";

const MAX_DAYS = 731;

export async function setOnlyOpenDays(onlyOpenDays: boolean) {
  const professional = await requireProfessional();
  await prisma.professional.update({ where: { id: professional.id }, data: { onlyOpenDays } });
  revalidatePath("/dashboard");
}

export async function setBookingMonths(formData: FormData) {
  const professional = await requireProfessional();
  const bookingMonths = Number(formData.get("bookingMonths"));
  if (![1, 2, 3, 6, 12].includes(bookingMonths)) return;
  await prisma.professional.update({ where: { id: professional.id }, data: { bookingMonths } });
  revalidatePath("/dashboard");
}

export async function setDayOpen(day: string, open: boolean) {
  const professional = await requireProfessional();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return;
  const row = { professionalId: professional.id, day };
  if (open) {
    await prisma.openDay.createMany({ data: [row], skipDuplicates: true });
  } else {
    await prisma.openDay.deleteMany({ where: row });
  }
  revalidatePath("/dashboard");
}

export async function changePeriod(formData: FormData) {
  const professional = await requireProfessional();
  const dates = [String(formData.get("from")), String(formData.get("to"))].sort();
  const from = parseISO(dates[0]);
  const to = parseISO(dates[1]);
  if (!isValid(from) || !isValid(to)) return;

  const days: string[] = [];
  for (let d = from; d <= to && days.length < MAX_DAYS; d = addDays(d, 1)) {
    days.push(format(d, "yyyy-MM-dd"));
  }

  if (formData.get("intent") === "close") {
    await prisma.openDay.deleteMany({
      where: { professionalId: professional.id, day: { in: days } },
    });
  } else {
    await prisma.openDay.createMany({
      data: days.map((day) => ({ professionalId: professional.id, day })),
      skipDuplicates: true,
    });
  }
  revalidatePath("/dashboard");
}
