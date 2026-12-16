// "06 12 34 56 78", "+33 6 12 34 56 78" and "0033612345678" all become "33612345678".
export function internationalNumber(phone: string) {
  const digits = phone.replace(/\(0\)/g, "").replace(/[^\d+]/g, "");
  if (digits.startsWith("+")) return digits.slice(1);
  if (digits.startsWith("00")) return digits.slice(2);
  return digits.startsWith("0") ? `33${digits.slice(1)}` : digits;
}
