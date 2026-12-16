import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession, passwordVersion } from "@/lib/session";

export async function requireProfessional() {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  const professional = await prisma.professional.findUnique({
    where: { id: session.professionalId },
  });
  if (!professional || passwordVersion(professional.passwordHash) !== session.passwordVersion) {
    redirect("/login");
  }

  return professional;
}
