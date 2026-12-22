import { z } from "zod";
export const amount = z
  .string()
  .regex(/^\d{1,6}(\.\d{1,2})?$/)
  .transform((x) => Math.round(Number(x) * 100))
  .pipe(z.number().positive());
export const qty = z.coerce.number().int().min(1).max(10);
export const key = z.coerce.number().int().positive().max(2147483647);
export function safe(s: string) {
  return /^\/(?!\/)[a-zA-Z0-9/_?=&%.+-]*$/.test(s) ? s : "";
}
export function money(n: number) {
  return "$" + (n / 100).toFixed(2);
}
