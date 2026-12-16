import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";

const MAX_ATTEMPTS = 10;
const WINDOW_MS = 15 * 60 * 1000;

export async function allowLookup() {
  // Vercel overwrites this header, so a visitor cannot forge it.
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "local";
  const now = Date.now();

  await prisma.lookupAttempt.deleteMany({
    where: { createdAt: { lt: new Date(now - WINDOW_MS) } },
  });
  await prisma.lookupAttempt.create({ data: { ip } });
  const count = await prisma.lookupAttempt.count({ where: { ip } });
  return count <= MAX_ATTEMPTS;
}
