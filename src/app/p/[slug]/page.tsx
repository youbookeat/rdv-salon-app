import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SavedLinks } from "@/components/saved-links";
import { prisma } from "@/lib/prisma";
import { PhoneForm } from "../../phone-form";

type Props = { params: Promise<{ slug: string }> };

async function findProfessional({ params }: Props) {
  const { slug } = await params;
  return prisma.professional.findUnique({
    where: { slug },
    select: { slug: true, businessName: true, accentColor: true },
  });
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const professional = await findProfessional(props);
  return professional ? { title: `Réserver chez ${professional.businessName}` } : {};
}

export default async function ProfessionalPage(props: Props) {
  const professional = await findProfessional(props);
  if (!professional) notFound();

  return (
    <div
      className="page-glow flex min-h-screen flex-col justify-center px-4 py-10"
      style={{ "--accent": professional.accentColor } as React.CSSProperties}
    >
      <div className="mx-auto w-full max-w-sm">
        <span className="btn-accent mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full font-display text-2xl">
          {professional.businessName.charAt(0).toUpperCase()}
        </span>
        <h1 className="mb-7 text-center text-3xl leading-tight font-semibold text-balance">
          {professional.businessName}
        </h1>

        <section className="card rounded-2xl p-5">
          <SavedLinks businessName={professional.businessName} />
          <PhoneForm slug={professional.slug} />
          <p className="mt-3 text-xs text-neutral-500">
            La réservation est réservée aux clientes du salon. Première fois ? Demande à ton
            professionnel de t&apos;ajouter.
          </p>
        </section>

        <Link href="/" className="mt-5 block text-center text-sm text-neutral-600 underline">
          Choisir un autre professionnel
        </Link>
      </div>
    </div>
  );
}
