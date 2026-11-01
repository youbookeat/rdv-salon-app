import { prisma } from "@/lib/prisma";

export async function getActiveClientByToken(token: string) {
  const client = await prisma.client.findUnique({
    where: { token },
    include: { professional: true },
  });

  if (!client || client.status !== "ACTIVE") return null;
  return client;
}
