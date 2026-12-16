"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { isValidInvite } from "@/lib/invite";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/session";

export type RegisterState = { error: string } | null;

async function freeSlug(businessName: string) {
  const base =
    businessName
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "salon";
  let slug = base;
  for (let n = 2; await prisma.professional.findUnique({ where: { slug } }); n++) {
    slug = `${base}-${n}`;
  }
  return slug;
}

export async function register(
  invite: string,
  _prev: RegisterState,
  formData: FormData
): Promise<RegisterState> {
  if (!(await isValidInvite(invite))) return { error: "Cette invitation n'est plus valable." };

  const name = String(formData.get("name") ?? "").trim();
  const businessName = String(formData.get("businessName") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const confirmation = String(formData.get("confirmPassword") ?? "");

  if (!name || !businessName || !email) return { error: "Merci de remplir tous les champs." };
  if (password.length < 8) {
    return { error: "Le mot de passe doit faire au moins 8 caractères." };
  }
  if (password !== confirmation) return { error: "Les deux mots de passe ne sont pas identiques." };
  if (await prisma.professional.findUnique({ where: { email } })) {
    return { error: "Cet email est déjà utilisé par un autre compte." };
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const professional = await prisma.professional.create({
    data: {
      name,
      businessName,
      email,
      passwordHash,
      slug: await freeSlug(businessName),
      // Monday to Saturday, 9h-19h: editable in "Horaires".
      workingHours: {
        create: [1, 2, 3, 4, 5, 6].map((weekday) => ({
          weekday,
          startMinutes: 9 * 60,
          endMinutes: 19 * 60,
        })),
      },
    },
  });

  await createSession(professional.id, passwordHash);
  redirect("/dashboard/services");
}
