// Email sending with a graceful free-tier fallback.
// If RESEND_API_KEY is set, emails are actually sent via Resend (free tier: 100/day, 3000/month).
// Otherwise, emails are logged to the console (and kept in dev-mail.log) so the flow can be
// tested for free before any paid/external service is configured.

import { appendFile } from "fs/promises";
import path from "path";

type MailInput = {
  to: string;
  subject: string;
  html: string;
  text: string;
};

const RESEND_API_KEY = process.env.RESEND_API_KEY;
const MAIL_FROM = process.env.MAIL_FROM ?? "RDV Salon <onboarding@resend.dev>";
const devLogPath = path.join(process.cwd(), "dev-mail.log");

export async function sendMail({ to, subject, html, text }: MailInput) {
  if (RESEND_API_KEY) {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from: MAIL_FROM, to, subject, html, text }),
    });

    if (!res.ok) {
      const body = await res.text();
      console.error("[mail] Resend error", res.status, body);
    }
    return;
  }

  const entry = `\n--- ${new Date().toISOString()} ---\nTo: ${to}\nSubject: ${subject}\n\n${text}\n`;
  console.log("[mail:dev] " + entry);
  try {
    await appendFile(devLogPath, entry, "utf8");
  } catch {
    // best effort only, never block the request flow on local logging
  }
}
