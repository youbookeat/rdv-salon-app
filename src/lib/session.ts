import { createHmac } from "crypto";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const SESSION_COOKIE = "rdv_session";

function secretValue() {
  const value = process.env.SESSION_SECRET;
  if (value) return value;
  if (process.env.NODE_ENV === "production") throw new Error("SESSION_SECRET is not set");
  return "dev-only-insecure-secret-change-me";
}

export const secretKey = () => new TextEncoder().encode(secretValue());

type SessionPayload = {
  professionalId: string;
  passwordVersion: string;
};

// Changes whenever the password does, which signs out every other device.
export function passwordVersion(passwordHash: string) {
  return createHmac("sha256", secretValue()).update(passwordHash).digest("base64url").slice(0, 16);
}

export async function createSession(professionalId: string, passwordHash: string) {
  const payload: SessionPayload = {
    professionalId,
    passwordVersion: passwordVersion(passwordHash),
  };
  const token = await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(secretKey());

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

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify<SessionPayload>(token, secretKey());
    // Other signed tokens (invitations) must not pass for a session.
    return typeof payload.professionalId === "string" ? payload : null;
  } catch {
    return null;
  }
}
