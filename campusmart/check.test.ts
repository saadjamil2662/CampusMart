import { expect, test } from "vitest";
import { amount, qty, key, safe } from "./src/check";
test.each([
  ["0.01", 1],
  ["19.90", 1990],
  ["1", 100],
] as const)("cents %s", (x, n) => expect(amount.parse(x)).toBe(n));
test.each(["0", "-3", "3.145", "1e2", ""])("invalid amount %s", (x) =>
  expect(amount.safeParse(x).success).toBe(false),
);
test.each(["//outside.org", "https://outside.org", "/\\outside.org"])(
  "reject external %s",
  (x) => expect(safe(x)).toBe(""),
);
test("restore product", () => expect(safe("/products/1")).toBe("/products/1"));
test("no fractional orders", () =>
  expect(qty.safeParse(1.5).success).toBe(false));
test("bounded ids", () =>
  expect(key.safeParse(2147483648).success).toBe(false));
