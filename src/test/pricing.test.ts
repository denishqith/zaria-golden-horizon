import { describe, expect, it } from "vitest";
import { orderCharge, sellingRate } from "@/lib/pricing";

describe("pricing", () => {
  it("adds exactly a 10% markup to the provider rate", () => {
    expect(sellingRate(1000)).toBe(1100);
    expect(sellingRate("2.4")).toBe(2.64);
  });
  it("charges the displayed per-1,000 selling rate proportionally", () => {
    expect(orderCharge(1000, sellingRate(1000))).toBe(1100);
    expect(orderCharge(2500, 1100)).toBe(2750);
    expect(orderCharge(100, 2.64)).toBe(0.26);
  });
});
