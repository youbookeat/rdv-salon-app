import { createInvite } from "@/lib/invite";
import { requireProfessional } from "../actions.shared";
import { PasswordForm, ProfileForm } from "./forms";
import { InviteLink } from "./invite-link";

export default async function AccountPage() {
  const { id, name, businessName, email, accentColor } = await requireProfessional();

  return (
    <div className="space-y-6">
      <h1 className="text-lg font-semibold">Mon compte</h1>
      <ProfileForm profile={{ name, businessName, email, accentColor }} />
      <PasswordForm />
      <InviteLink invite={await createInvite(id)} />
    </div>
  );
}
