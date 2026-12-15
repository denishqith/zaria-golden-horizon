import { describe, expect, it } from "vitest";
import { formatKs, isPerItem, matchesPlatform, orderCharge, sellingRate, serviceCharge } from "@/lib/pricing";

describe("pricing", () => {
  it("rounds half-Kyat rates upward after markup", () => {
    expect(sellingRate(15)).toBe(17);
  });
  it("uses the rounded displayed rate for the wallet charge even for older decimal rates", () => {
    expect(serviceCharge(1000, { selling_rate: 2456.42, min_order: 100, max_order: 10000 })).toBe(2456);
    expect(orderCharge(750, 17)).toBe(13);
  });
  it("formats existing wallet balances without changing their numeric value", () => {
    const balance = 2456.42;
    expect(formatKs(balance)).toBe("2,456 Ks");
    expect(balance).toBe(2456.42);
  });
  it("adds exactly a 10% markup and rounds the selling rate to whole Kyat", () => {
    expect(sellingRate(1000)).toBe(1100);
    expect(sellingRate("2.4")).toBe(3);
    expect(sellingRate("29.3993")).toBe(32);
  });
  it("charges the displayed per-1,000 selling rate proportionally in whole Kyat", () => {
    expect(orderCharge(1000, sellingRate(1000))).toBe(1100);
    expect(orderCharge(2500, 1100)).toBe(2750);
    expect(orderCharge(500, 32)).toBe(16);
    expect(orderCharge(100, 3)).toBe(0);
  });
  it("charges min=max=1 subscription services per item instead of per 1,000", () => {
    const service = { selling_rate: 1100, min_order: 1, max_order: 1 };
    expect(isPerItem(service)).toBe(true);
    expect(serviceCharge(1, service)).toBe(1100);
  });
  it("puts non-social services such as Canva and Netflix under Other", () => {
    expect(matchesPlatform("Premium Subscription Canva", "Other")).toBe(true);
    expect(matchesPlatform("Premium Subscription Netflix", "Other")).toBe(true);
    expect(matchesPlatform("Telegram Premium", "Other")).toBe(false);
  });
});
