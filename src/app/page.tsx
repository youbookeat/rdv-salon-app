import Link from "next/link";
import { redirect } from "next/navigation";
import { SavedLinks } from "@/components/saved-links";
import { getSession } from "@/lib/session";

export default async function Home() {
  if (await getSession()) redirect("/dashboard");

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-sm flex-col justify-center px-4 py-10">
      <h1 className="mb-8 text-center text-2xl font-semibold">Prends rendez-vous au salon</h1>

      <section className="rounded-2xl border border-neutral-200 bg-white p-5">
        <h2 className="mb-3 text-base font-semibold">💅 Je suis une cliente</h2>
        <SavedLinks />
        <ol className="list-decimal space-y-2 pl-5 text-sm text-neutral-600">
          <li>Demande ton lien personnel à ta prothésiste ou à ta coiffeuse.</li>
          <li>Elle te l&apos;envoie par SMS ou WhatsApp.</li>
          <li>Ouvre-le pour choisir ton créneau. Aucun mot de passe à créer.</li>
        </ol>
        <p className="mt-3 text-xs text-neutral-500">
          Tu l&apos;as déjà reçu ? Cherche le message et touche le lien. Garde-le, il te servira à
          chaque fois.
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
