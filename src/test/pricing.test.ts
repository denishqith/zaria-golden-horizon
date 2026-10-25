import { describe, expect, it } from "vitest";
import { orderCharge, sellingRate } from "@/lib/pricing";

describe("pricing", () => {
  it("adds a 50% markup to the provider rate", () => {
    expect(sellingRate(1000)).toBe(1500);
    expect(sellingRate("2.4")).toBe(3.6);
  });
  it("charges (quantity / 1000) * selling rate", () => {
    expect(orderCharge(2500, 1500)).toBe(3750);
    expect(orderCharge(100, 3.6)).toBe(0.36);
  });
});
