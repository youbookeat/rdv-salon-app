import Link from "next/link";
import { redirect } from "next/navigation";
import { SavedLinks } from "@/components/saved-links";
import { getSession } from "@/lib/session";
import { PhoneForm } from "./phone-form";

export default async function Home() {
  if (await getSession()) redirect("/dashboard");

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-sm flex-col justify-center px-4 py-10">
      <h1 className="mb-8 text-center text-2xl font-semibold">Prends rendez-vous au salon</h1>

      <section className="rounded-2xl border border-neutral-200 bg-white p-5">
        <h2 className="mb-3 text-base font-semibold">💅 Je suis une cliente</h2>
        <SavedLinks />
        <PhoneForm />
        <p className="mt-3 text-xs text-neutral-500">
          La réservation est réservée aux clientes du salon. Première fois ? Demande à ta
          prothésiste ou à ta coiffeuse de t&apos;ajouter.
        </p>
      </section>

      <Link
        href="/login"
        className="mt-4 block rounded-xl border border-neutral-300 px-4 py-3 text-center text-sm font-medium text-neutral-700 active:bg-neutral-100"
      >
        Je suis professionnelle : me connecter
      </Link>
    </div>
  );
}
