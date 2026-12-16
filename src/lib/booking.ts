import { prisma } from "@/lib/prisma";

type NewAppointment = {
  professionalId: string;
  serviceId: string;
  clientId: string;
  startAt: Date;
  endAt: Date;
  comment: string | null;
};

// The advisory lock serializes bookings per professional, so two people can't take the same slot.
export async function createAppointmentIfFree(data: NewAppointment) {
  return prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${data.professionalId}))`;
    const conflict = await tx.appointment.findFirst({
      where: {
        professionalId: data.professionalId,
        status: "CONFIRMED",
        startAt: { lt: data.endAt },
        endAt: { gt: data.startAt },
      },
    });
    if (conflict) return false;
    await tx.appointment.create({ data });
    return true;
  });
}
