"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/session";
import { requireProfessional } from "../actions.shared";

export type FormState = { ok: boolean; message: string } | null;

export async function updateProfile(_prev: FormState, formData: FormData): Promise<FormState> {
  const professional = await requireProfessional();
  const name = String(formData.get("name") ?? "").trim();
  const businessName = String(formData.get("businessName") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const accentColor = String(formData.get("accentColor") ?? "");

  if (!name || !businessName || !email || !/^#[0-9a-f]{6}$/i.test(accentColor)) {
    return { ok: false, message: "Merci de remplir tous les champs." };
  }

  const taken = await prisma.professional.findFirst({
    where: { email, id: { not: professional.id } },
  });
  if (taken) return { ok: false, message: "Cet email est déjà utilisé par un autre compte." };

  await prisma.professional.update({
    where: { id: professional.id },
    data: { name, businessName, email, accentColor },
  });
  revalidatePath("/dashboard", "layout");
  return { ok: true, message: "Informations enregistrées." };
}

export async function changePassword(_prev: FormState, formData: FormData): Promise<FormState> {
  const professional = await requireProfessional();
  const current = String(formData.get("currentPassword") ?? "");
  const next = String(formData.get("newPassword") ?? "");
  const confirmation = String(formData.get("confirmPassword") ?? "");

  if (!(await bcrypt.compare(current, professional.passwordHash))) {
    return { ok: false, message: "Le mot de passe actuel est incorrect." };
  }
  if (next.length < 8) {
    return { ok: false, message: "Le nouveau mot de passe doit faire au moins 8 caractères." };
  }
  if (next !== confirmation) {
    return { ok: false, message: "Les deux mots de passe ne sont pas identiques." };
  }

  const passwordHash = await bcrypt.hash(next, 10);
  await prisma.professional.update({ where: { id: professional.id }, data: { passwordHash } });
  await createSession(professional.id, passwordHash);
  return { ok: true, message: "Mot de passe modifié." };
}
