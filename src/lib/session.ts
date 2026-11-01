import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const SESSION_COOKIE = "rdv_session";
const secretValue = process.env.SESSION_SECRET ?? "dev-only-insecure-secret-change-me";
const secret = new TextEncoder().encode(secretValue);

type SessionPayload = {
  professionalId: string;
};

export async function createSession(professionalId: string) {
  const token = await new SignJWT({ professionalId } satisfies SessionPayload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(secret);

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function destroySession() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

export async function getSessionProfessionalId(): Promise<string | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, secret);
    const professionalId = (payload as SessionPayload).professionalId;
    return professionalId ?? null;
  } catch {
    return null;
  }
}
