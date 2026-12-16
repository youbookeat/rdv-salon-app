export const COMMENT_MAX = 500;

export function cleanComment(value: unknown) {
  return String(value ?? "").trim().slice(0, COMMENT_MAX) || null;
}
