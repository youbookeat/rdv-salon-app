"use server";

import { revalidatePath } from "next/cache";
import { getActiveClientByToken } from "@/lib/client-access";
import { createAppointmentIfFree } from "@/lib/booking";
import { cleanComment } from "@/lib/comment";
import { getAvailableSlots, isSlotStillFree } from "@/lib/availability";
import { prisma } from "@/lib/prisma";
import { sendMail } from "@/lib/mail";
import { formatDateTimeLong } from "@/lib/format";

export async function getSlotsAction(token: string, serviceId: string, dateISO: string) {
  const client = await getActiveClientByToken(token);
  if (!client) return [];

  const service = await prisma.service.findFirst({
    where: { id: serviceId, professionalId: client.professionalId, active: true },
  });
  if (!service) return [];

  const slots = await getAvailableSlots(client.professionalId, serviceId, new Date(dateISO));
  return slots.map((s) => s.toISOString());
}

export async function bookAppointmentAction(
  token: string,
  serviceId: string,
  startAtISO: string,
  comment: string
): Promise<{ ok: boolean; message: string }> {
  const client = await getActiveClientByToken(token);
  if (!client) return { ok: false, message: "Accès non reconnu." };

  const service = await prisma.service.findFirst({
    where: { id: serviceId, professionalId: client.professionalId, active: true },
  });
  if (!service) return { ok: false, message: "Cette prestation n'existe plus." };

  const startAt = new Date(startAtISO);
  const free = await isSlotStillFree(client.professionalId, serviceId, startAt);
  if (!free) {
    return { ok: false, message: "Ce créneau vient d'être pris, choisis-en un autre." };
  }

  const endAt = new Date(startAt.getTime() + service.durationMinutes * 60000);

  const created = await createAppointmentIfFree({
    professionalId: client.professionalId,
    serviceId,
    clientId: client.id,
    startAt,
    endAt,
    comment: cleanComment(comment),
  });
  if (!created) {
    return { ok: false, message: "Ce créneau vient d'être pris, choisis-en un autre." };
  }

  if (client.email) {
    await sendMail({
      to: client.email,
      subject: `Rendez-vous confirmé — ${client.professional.businessName}`,
      text: `Bonjour ${client.firstName},\n\nTon rendez-vous "${service.name}" est confirmé le ${formatDateTimeLong(
        startAt
      )} chez ${client.professional.businessName}.\n\nA bientôt !`,
      html: `<p>Bonjour ${client.firstName},</p><p>Ton rendez-vous <strong>${service.name}</strong> est confirmé le <strong>${formatDateTimeLong(
        startAt
      )}</strong> chez ${client.professional.businessName}.</p><p>A bientôt !</p>`,
    });
  }

  revalidatePath(`/c/${token}`);
  revalidatePath("/dashboard");
  return { ok: true, message: "Rendez-vous confirmé !" };
}

export async function cancelOwnAppointmentAction(token: string, appointmentId: string) {
  const client = await getActiveClientByToken(token);
  if (!client) return;

  await prisma.appointment.updateMany({
    where: { id: appointmentId, clientId: client.id, startAt: { gt: new Date() } },
    data: { status: "CANCELLED" },
  });

  revalidatePath(`/c/${token}`);
  revalidatePath("/dashboard");
}
