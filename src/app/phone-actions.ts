"use server";

import { redirect } from "next/navigation";
import { allowLookup } from "@/lib/lookup-limit";
import { internationalNumber } from "@/lib/phone";
import { prisma } from "@/lib/prisma";

export type LookupState = {
  error?: string;
  choices?: { token: string; label: string }[];
} | null;

export async function findByPhone(_prev: LookupState, formData: FormData): Promise<LookupState> {
  const phone = internationalNumber(String(formData.get("phone") ?? ""));
  if (phone.length < 9) return { error: "Entre ton numéro de téléphone complet." };

  if (!(await allowLookup())) {
    return { error: "Trop d'essais. Réessaie dans quelques minutes." };
  }

  const clients = await prisma.client.findMany({ include: { professional: true } });
  const matches = clients.filter((c) => internationalNumber(c.phone) === phone);
  // A block applies to the number, even if the same professional has it on a second record.
  const blockedBy = new Set(
    matches.filter((c) => c.status === "REMOVED").map((c) => c.professionalId)
  );
  const allowed = matches.filter((c) => !blockedBy.has(c.professionalId));

  // Same answer for an unknown number and a blocked one.
  if (allowed.length === 0) {
    return {
      error: "Ce numéro n'est pas reconnu. Demande à ta professionnelle de t'ajouter.",
    };
  }
  if (allowed.length === 1) redirect(`/c/${allowed[0].token}`);

  return {
    choices: allowed.map((c) => ({
      token: c.token,
      label: `${c.professional.businessName} (${c.firstName})`,
    })),
  };
}
