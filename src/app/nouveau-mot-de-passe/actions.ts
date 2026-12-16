"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { resetCodeHash } from "@/lib/password-reset";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/session";

export async function resetPassword(
  code: string,
  _prev: string | null,
  formData: FormData
): Promise<string> {
  const password = String(formData.get("password") ?? "");
  const confirmation = String(formData.get("confirmPassword") ?? "");
  if (password.length < 8) return "Le mot de passe doit faire au moins 8 caractères.";
  if (password !== confirmation) return "Les deux mots de passe ne sont pas identiques.";

  const where = {
    resetTokenHash: resetCodeHash(code),
    resetTokenExpiresAt: { gt: new Date() },
  };
  const professional = await prisma.professional.findFirst({ where });
  const passwordHash = await bcrypt.hash(password, 10);
  // Clearing the code in the same update makes the link single-use.
  const { count } = await prisma.professional.updateMany({
    where,
    data: { passwordHash, resetTokenHash: null, resetTokenExpiresAt: null },
  });
  if (!professional || count !== 1) return "Ce lien n'est plus valable.";

  await createSession(professional.id, passwordHash);
  redirect("/dashboard");
}
