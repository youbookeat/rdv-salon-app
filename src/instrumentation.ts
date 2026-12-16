// Vercel servers run in UTC, while every opening hour and appointment is meant in salon time.
export function register() {
  process.env.TZ = "Europe/Paris";
}
