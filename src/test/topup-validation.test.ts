import { describe, expect, it } from "vitest";
import { validateTopup } from "@/lib/topup-validation";

describe("top-up submission rules", () => {
  it("blocks below 1,000 Ks and allows the real minimum", () => {
    expect(validateTopup("999", "123456", []).canSubmit).toBe(false);
    expect(validateTopup("1000", "123456", []).canSubmit).toBe(true);
  });
  it("requires exactly six transaction digits", () => {
    expect(validateTopup("1000", "12345", []).canSubmit).toBe(false);
    expect(validateTopup("1000", "abcdef", []).canSubmit).toBe(false);
  });
  it("blocks an identical pending amount and transaction, not a reviewed request", () => {
    const request = { amount: 1000, transaction_last_6_digits: "123456", status: "Pending" };
    expect(validateTopup("1000", "123456", [request]).duplicate).toBe(true);
    expect(validateTopup("1000", "123456", [request]).canSubmit).toBe(false);
    expect(validateTopup("1001", "123456", [request]).duplicate).toBe(false);
    expect(validateTopup("1000", "123456", [{ ...request, status: "Approved" }]).canSubmit).toBe(true);
  });
});