"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/session";

export async function loginAction(_prevState: string | null, formData: FormData): Promise<string> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return "Merci de renseigner ton email et ton mot de passe.";
  }

  const professional = await prisma.professional.findUnique({ where: { email } });
  if (!professional) {
    return "Email ou mot de passe incorrect.";
  }

  const valid = await bcrypt.compare(password, professional.passwordHash);
  if (!valid) {
    return "Email ou mot de passe incorrect.";
  }

  await createSession(professional.id, professional.passwordHash);
  redirect("/dashboard");
}
