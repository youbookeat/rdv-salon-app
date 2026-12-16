import Link from "next/link";
import { redirect } from "next/navigation";
import { BrandMark } from "@/components/icons";
import { SavedLinks } from "@/components/saved-links";
import { getSession } from "@/lib/session";
import { PhoneForm } from "./phone-form";

export default async function Home() {
  if (await getSession()) redirect("/dashboard");

  return (
    <div className="page-glow flex min-h-screen flex-col justify-center px-4 py-10">
      <div className="mx-auto w-full max-w-sm">
      <BrandMark />
      <h1 className="text-center text-3xl leading-tight font-semibold text-balance">
        Prends <span className="whitespace-nowrap">rendez-vous</span> au salon
      </h1>
      <p className="mt-2 mb-7 text-center text-sm text-neutral-500">Ongles et coiffure, en quelques secondes.</p>

      <section className="card rounded-2xl p-5">
        <h2 className="mb-3 text-lg font-semibold">Je suis une cliente</h2>
        <SavedLinks />
        <PhoneForm />
        <p className="mt-3 text-xs text-neutral-500">
          La réservation est réservée aux clientes du salon. Première fois ? Demande à ta
          prothésiste ou à ta coiffeuse de t&apos;ajouter.
        </p>
      </section>

      <Link
        href="/login"
        className="mt-4 block rounded-xl border border-neutral-300 bg-white/70 px-4 py-3 text-center text-sm font-medium text-neutral-700 active:bg-neutral-100"
      >
        Je suis professionnelle : me connecter
      </Link>
      </div>
    </div>
  );
}
