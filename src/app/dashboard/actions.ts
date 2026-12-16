"use server";

import { nanoid } from "nanoid";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { addMinutes, format } from "date-fns";
import { createAppointmentIfFree } from "@/lib/booking";
import { cleanComment } from "@/lib/comment";
import { internationalNumber } from "@/lib/phone";
import { prisma } from "@/lib/prisma";
import { destroySession } from "@/lib/session";
import { sendMail } from "@/lib/mail";
import { hhmmToMinutes } from "@/lib/format";
import { requireProfessional } from "./actions.shared";

const BASE_URL =
  process.env.APP_BASE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

export async function logoutAction() {
  await destroySession();
  redirect("/login");
}

// ---------- Clientes ----------

export async function addClient(formData: FormData) {
  const professional = await requireProfessional();

  const firstName = String(formData.get("firstName") ?? "").trim();
  const lastName = String(formData.get("lastName") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim() || null;

  const number = internationalNumber(phone);
  if (!firstName || number.length < 9) redirect("/dashboard/clients?error=phone");

  // One record per number, so that deleting a client is enough to stop her booking.
  const existing = (
    await prisma.client.findMany({ where: { professionalId: professional.id } })
  ).filter((c) => internationalNumber(c.phone) === number);
  if (existing.some((c) => c.status === "ACTIVE")) redirect("/dashboard/clients?error=exists");

  // A new token, so the link she had before being deleted stays dead.
  const data = { firstName, lastName, phone, email, token: nanoid(24) };
  const client = existing[0]
    ? await prisma.client.update({
        where: { id: existing[0].id },
        data: { ...data, status: "ACTIVE" },
      })
    : await prisma.client.create({ data: { ...data, professionalId: professional.id } });

  const bookingLink = `${BASE_URL}/p/${professional.slug}`;
  if (email) {
    await sendMail({
      to: email,
      subject: `${professional.businessName} — ton lien de réservation`,
      text: `Bonjour ${firstName},\n\n${professional.name} (${professional.businessName}) t'a ajoutée pour pouvoir réserver tes rendez-vous en ligne.\n\nRéserve ici avec ton numéro de téléphone :\n${bookingLink}\n\nA très vite !`,
      html: `<p>Bonjour ${firstName},</p><p><strong>${professional.name}</strong> (${professional.businessName}) t'a ajoutée pour pouvoir réserver tes rendez-vous en ligne.</p><p>Réserve ici avec ton numéro de téléphone :<br/><a href="${bookingLink}">${bookingLink}</a></p><p>A très vite !</p>`,
    });
  }

  revalidatePath("/dashboard/clients");
  redirect("/dashboard/clients");
}

// The row is only hidden, so appointments already booked stay in the planning.
export async function removeClient(clientId: string) {
  const professional = await requireProfessional();
  await prisma.client.updateMany({
    where: { id: clientId, professionalId: professional.id },
    data: { status: "REMOVED" },
  });
  revalidatePath("/dashboard/clients");
  redirect("/dashboard/clients");
}

// ---------- Prestations ----------

export async function createService(formData: FormData) {
  const professional = await requireProfessional();
  const name = String(formData.get("name") ?? "").trim();
  const durationMinutes = Number(formData.get("durationMinutes"));
  const price = Number(formData.get("price"));

  if (!name || !durationMinutes || Number.isNaN(price)) return;

  await prisma.service.create({
    data: { professionalId: professional.id, name, durationMinutes, price },
  });
  revalidatePath("/dashboard/services");
}

export async function updateService(serviceId: string, formData: FormData) {
  const professional = await requireProfessional();
  const name = String(formData.get("name") ?? "").trim();
  const durationMinutes = Number(formData.get("durationMinutes"));
  const price = Number(formData.get("price"));

  if (!name || !(durationMinutes > 0) || !(price >= 0)) return;

  await prisma.service.updateMany({
    where: { id: serviceId, professionalId: professional.id },
    data: { name, durationMinutes, price },
  });
  revalidatePath("/dashboard/services");
}

export async function toggleServiceActive(serviceId: string) {
  const professional = await requireProfessional();
  const service = await prisma.service.findFirst({
    where: { id: serviceId, professionalId: professional.id },
  });
  if (!service) return;

  await prisma.service.update({
    where: { id: service.id },
    data: { active: !service.active },
  });
  revalidatePath("/dashboard/services");
}

// ---------- Horaires ----------

const WEEKDAYS = [0, 1, 2, 3, 4, 5, 6];

export async function setWorkingHours(formData: FormData) {
  const professional = await requireProfessional();

  const rows: { professionalId: string; weekday: number; startMinutes: number; endMinutes: number }[] = [];

  for (const weekday of WEEKDAYS) {
    const closed = formData.get(`closed-${weekday}`) === "on";
    if (closed) continue;

    const start = String(formData.get(`start-${weekday}`) ?? "");
    const end = String(formData.get(`end-${weekday}`) ?? "");
    if (!start || !end) continue;

    const startMinutes = hhmmToMinutes(start);
    const endMinutes = hhmmToMinutes(end);
    if (endMinutes <= startMinutes) redirect("/dashboard/hours?error=1");

    const pauseStart = String(formData.get(`pauseStart-${weekday}`) ?? "");
    const pauseEnd = String(formData.get(`pauseEnd-${weekday}`) ?? "");
    const day = { professionalId: professional.id, weekday };
    if (!pauseStart && !pauseEnd) {
      rows.push({ ...day, startMinutes, endMinutes });
      continue;
    }

    const from = hhmmToMinutes(pauseStart);
    const to = hhmmToMinutes(pauseEnd);
    if (!pauseStart || !pauseEnd || !(startMinutes < from && from < to && to < endMinutes)) {
      redirect("/dashboard/hours?error=1");
    }
    rows.push({ ...day, startMinutes, endMinutes: from }, { ...day, startMinutes: to, endMinutes });
  }

  await prisma.$transaction([
    prisma.workingHour.deleteMany({ where: { professionalId: professional.id } }),
    prisma.workingHour.createMany({ data: rows }),
  ]);

  revalidatePath("/dashboard/hours");
  redirect("/dashboard/hours?saved=1");
}

export async function addBlock(formData: FormData) {
  const professional = await requireProfessional();
  const startAt = new Date(String(formData.get("startAt")));
  const endAt = new Date(String(formData.get("endAt")));
  const reason = String(formData.get("reason") ?? "").trim() || null;

  if (Number.isNaN(startAt.getTime()) || Number.isNaN(endAt.getTime()) || endAt <= startAt) return;

  await prisma.availabilityBlock.create({
    data: { professionalId: professional.id, startAt, endAt, reason },
  });
  revalidatePath("/dashboard/hours");
}

export async function deleteBlock(blockId: string) {
  const professional = await requireProfessional();
  await prisma.availabilityBlock.deleteMany({
    where: { id: blockId, professionalId: professional.id },
  });
  revalidatePath("/dashboard/hours");
}

// ---------- Rendez-vous ----------

export async function createManualAppointment(formData: FormData) {
  const professional = await requireProfessional();
  const clientId = String(formData.get("clientId") ?? "");
  const serviceId = String(formData.get("serviceId") ?? "");
  const startAt = new Date(String(formData.get("startAt")));
  const redirectDate = String(formData.get("redirectDate") ?? "");

  const [client, service] = await Promise.all([
    prisma.client.findFirst({ where: { id: clientId, professionalId: professional.id, status: "ACTIVE" } }),
    prisma.service.findFirst({ where: { id: serviceId, professionalId: professional.id, active: true } }),
  ]);

  if (!client || !service || Number.isNaN(startAt.getTime())) {
    redirect("/dashboard/new-appointment");
  }

  const created = await createAppointmentIfFree({
    professionalId: professional.id,
    serviceId,
    clientId,
    startAt,
    endAt: addMinutes(startAt, service.durationMinutes),
    comment: cleanComment(formData.get("comment")),
  });
  if (!created) {
    redirect(`/dashboard/new-appointment?date=${redirectDate}&conflict=1`);
  }

  revalidatePath("/dashboard");
  redirect(`/dashboard?date=${format(startAt, "yyyy-MM-dd")}`);
}

export async function cancelAppointmentByProfessional(appointmentId: string) {
  const professional = await requireProfessional();
  await prisma.appointment.updateMany({
    where: { id: appointmentId, professionalId: professional.id },
    data: { status: "CANCELLED" },
  });
  revalidatePath("/dashboard");
}
