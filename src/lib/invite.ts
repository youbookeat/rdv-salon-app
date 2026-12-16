import { SignJWT, jwtVerify } from "jose";
import { prisma } from "@/lib/prisma";
import { secretKey } from "@/lib/session";

// An invitation stops working once any account is created, or its author is deleted.
export async function createInvite(inviterId: string) {
  const accounts = await prisma.professional.count();
  return new SignJWT({ purpose: "invite", inviterId, accounts })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("7d")
    .sign(secretKey());
}

export async function isValidInvite(token: string) {
  try {
    const { payload } = await jwtVerify(token, secretKey());
    if (payload.purpose !== "invite") return false;
    const [inviter, accounts] = await Promise.all([
      prisma.professional.findUnique({ where: { id: String(payload.inviterId) } }),
      prisma.professional.count(),
    ]);
    return inviter !== null && accounts === payload.accounts;
  } catch {
    return false;
  }
}
