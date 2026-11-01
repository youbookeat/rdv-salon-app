import { redirect } from "next/navigation";
import { getSessionProfessionalId } from "@/lib/session";

export default async function Home() {
  const professionalId = await getSessionProfessionalId();
  redirect(professionalId ? "/dashboard" : "/login");
}
