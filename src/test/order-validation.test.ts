import { describe, expect, it } from "vitest";
import { validateOrder } from "@/lib/order-validation";
import { orderSubmissionMessage, orderDisplayStatus } from "@/lib/order-display";

const service = { selling_rate: 1100, min_order: 100, max_order: 10000 };
describe("order safety", () => {
  it("blocks below minimum with the actual minimum", () => {
    const result = validateOrder(service, "99", 5000);
    expect(result.quantityError).toBe("Minimum quantity is 100.");
    expect(result.canSubmit).toBe(false);
  });
  it("blocks above maximum with the actual maximum", () => {
    const result = validateOrder(service, "10001", 50000);
    expect(result.quantityError).toBe("Maximum quantity is 10,000.");
    expect(result.canSubmit).toBe(false);
  });
  it("blocks zero balance even before a service is selected", () => {
    expect(validateOrder(undefined, "", 0).insufficientBalance).toBe(true);
    expect(validateOrder(service, "100", 0).canSubmit).toBe(false);
  });
  it("blocks charges greater than balance and accepts exact balance", () => {
    expect(validateOrder(service, "1000", 1099).canSubmit).toBe(false);
    expect(validateOrder(service, "1000", 1100).canSubmit).toBe(true);
  });
  it("blocks blank, fractional and nonfinite quantities", () => {
    for (const text of ["", "100.5", "Infinity", "invalid"]) expect(validateOrder(service, text, 5000).canSubmit).toBe(false);
  });
  it("does not treat a loading balance as zero", () => {
    const result = validateOrder(service, "100", undefined);
    expect(result.insufficientBalance).toBe(false);
    expect(result.canSubmit).toBe(false);
  });
  it("blocks zero-rounded charges", () => {
    expect(validateOrder({ ...service, selling_rate: 1 }, "100", 5000).canSubmit).toBe(false);
  });
  it("displays a single truthful refund or review status", () => {
    expect(orderDisplayStatus({ status: "Pending", api_order_id: null, provider_submission_status: "Rejected", refunded_at: "2026-12-23" })).toBe("Refunded");
    expect(orderDisplayStatus({ status: "Pending", api_order_id: null, provider_submission_status: "Needs review" })).toBe("Needs review");
    expect(orderSubmissionMessage({ status: "Completed", api_order_id: null, provider_submission_status: "Reserved" })).not.toContain("pending");
  });
  it("shows refunded and review outcomes without promising a refund for review", () => {
    expect(orderSubmissionMessage({ status: "Refunded", api_order_id: null, provider_submission_status: "Rejected" })).toContain("returned to your wallet");
    expect(orderSubmissionMessage({ status: "Needs review", api_order_id: null, provider_submission_status: "Needs review" })).toContain("No automatic refund");
  });
});