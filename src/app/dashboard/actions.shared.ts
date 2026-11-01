import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionProfessionalId } from "@/lib/session";

export async function requireProfessional() {
  const professionalId = await getSessionProfessionalId();
  if (!professionalId) {
    redirect("/login");
  }

  const professional = await prisma.professional.findUnique({ where: { id: professionalId } });
  if (!professional) {
    redirect("/login");
  }

  return professional;
}
