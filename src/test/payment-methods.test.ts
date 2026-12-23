import { expect, it } from "vitest";
import { PAYMENT_METHODS } from "@/lib/payment-methods";

it("uses the provided KPay number for wallet top-ups", () => {
  expect(PAYMENT_METHODS.find((method) => method.id === "KBZPay")?.account).toBe("09402728621");
});

it("uses the provided KPay account holder", () => {
  expect(PAYMENT_METHODS.find((method) => method.id === "KBZPay")?.holder).toBe("Daw San San Win");
});

it("uses the provided WavePay destination", () => {
  expect(PAYMENT_METHODS.find((method) => method.id === "WavePay")?.account).toBe("09402728621");
});

it("uses the provided WavePay account holder", () => {
  expect(PAYMENT_METHODS.find((method) => method.id === "WavePay")?.holder).toBe("Daw San San Win");
});