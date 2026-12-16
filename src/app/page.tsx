import Link from "next/link";
import { redirect } from "next/navigation";
import { BrandMark } from "@/components/icons";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

export default async function Home() {
  if (await getSession()) redirect("/dashboard");

  const professionals = await prisma.professional.findMany({
    select: { slug: true, businessName: true, accentColor: true },
    orderBy: { createdAt: "asc" },
  });

  return (
    <div className="page-glow flex min-h-screen flex-col justify-center px-4 py-10">
      <div className="mx-auto w-full max-w-sm">
        <BrandMark />
        <h1 className="mb-7 text-center text-3xl leading-tight font-semibold text-balance">
          Prends <span className="whitespace-nowrap">rendez-vous</span> au salon
        </h1>

        <h2 className="mb-3 text-center text-lg font-semibold">Chez qui veux-tu réserver ?</h2>
        <ul className="space-y-3">
          {professionals.map((pro) => (
            <li key={pro.slug} style={{ "--accent": pro.accentColor } as React.CSSProperties}>
              <Link
                href={`/p/${pro.slug}`}
                className="card flex items-center gap-3 rounded-2xl p-4 active:scale-[0.98]"
              >
                <span className="btn-accent flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-display text-lg">
                  {pro.businessName.charAt(0).toUpperCase()}
                </span>
                <span className="flex-1 text-base font-semibold">{pro.businessName}</span>
                <span aria-hidden="true" className="text-neutral-400">
                  →
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <Link
          href="/login"
          className="mt-6 block rounded-xl border border-neutral-300 bg-white/70 px-4 py-3 text-center text-sm font-medium text-neutral-700 active:bg-neutral-100"
        >
          Je suis professionnelle : me connecter
        </Link>
      </div>
    </div>
  );
}
