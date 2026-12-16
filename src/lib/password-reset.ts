import { createHash } from "crypto";
import { prisma } from "@/lib/prisma";

export const resetCodeHash = (code: string) => createHash("sha256").update(code).digest("hex");

export async function findByResetCode(code: string) {
  if (!code) return null;
  return prisma.professional.findFirst({
    where: { resetTokenHash: resetCodeHash(code), resetTokenExpiresAt: { gt: new Date() } },
  });
}
