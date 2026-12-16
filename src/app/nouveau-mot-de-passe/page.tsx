import type { Metadata } from "next";
import { BrandMark } from "@/components/icons";
import { findByResetCode } from "@/lib/password-reset";
import { ResetForm } from "./form";

export const metadata: Metadata = { referrer: "no-referrer" };

export default async function ResetPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string }>;
}) {
  const { code = "" } = await searchParams;
  const professional = await findByResetCode(code);

  return (
    <div className="page-glow flex min-h-screen flex-col justify-center px-4 py-10">
      <div className="mx-auto w-full max-w-sm">
        <BrandMark />
        <h1 className="mb-2 text-center text-3xl font-semibold">Nouveau mot de passe</h1>
        {professional ? (
          <>
            <p className="mb-7 text-center text-sm text-neutral-500">
              Pour le compte {professional.email}
            </p>
            <ResetForm code={code} />
          </>
        ) : (
          <p className="text-center text-sm text-neutral-500">Ce lien n&apos;est plus valable.</p>
        )}
      </div>
    </div>
  );
}
