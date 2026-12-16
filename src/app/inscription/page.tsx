import { BrandMark } from "@/components/icons";
import { isValidInvite } from "@/lib/invite";
import { RegisterForm } from "./form";

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ invite?: string }>;
}) {
  const { invite = "" } = await searchParams;

  return (
    <div className="page-glow flex min-h-screen flex-col justify-center px-4 py-10">
      <div className="mx-auto w-full max-w-sm">
        <BrandMark />
        <h1 className="mb-7 text-center text-3xl font-semibold">Créer mon compte pro</h1>
        {(await isValidInvite(invite)) ? (
          <RegisterForm invite={invite} />
        ) : (
          <p className="text-center text-sm text-neutral-500">
            Cette invitation n&apos;est plus valable. Demande un nouveau lien à un professionnel du
            salon.
          </p>
        )}
      </div>
    </div>
  );
}
