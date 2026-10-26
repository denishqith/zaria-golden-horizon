import { expect, it } from "vitest";
import { PAYMENT_METHODS } from "@/lib/payment-methods";

it("uses the provided KPay number for wallet top-ups", () => {
  expect(PAYMENT_METHODS.find((method) => method.id === "KBZPay")?.account).toBe("09402728621");
});