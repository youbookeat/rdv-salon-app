"use server";

import { redirect } from "next/navigation";
import { allowLookup } from "@/lib/lookup-limit";
import { internationalNumber } from "@/lib/phone";
import { prisma } from "@/lib/prisma";

export type LookupState = { error: string } | null;

export async function findByPhone(
  slug: string,
  _prev: LookupState,
  formData: FormData
): Promise<LookupState> {
  const phone = internationalNumber(String(formData.get("phone") ?? ""));
  if (phone.length < 9) return { error: "Entre ton numéro de téléphone complet." };

  if (!(await allowLookup())) {
    return { error: "Trop d'essais. Réessaie dans quelques minutes." };
  }

  const clients = await prisma.client.findMany({
    where: { status: "ACTIVE", professional: { slug } },
  });
  const client = clients.find((c) => internationalNumber(c.phone) === phone);

  // Same answer for an unknown number and a deleted client.
  if (!client) {
    return {
      error: "Ce numéro n'est pas reconnu. Demande à ta professionnelle de t'ajouter.",
    };
  }
  redirect(`/c/${client.token}`);
}
