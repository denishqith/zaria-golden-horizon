import { describe, expect, it } from "vitest";
import { orderDisplayStatus, orderSubmissionMessage } from "@/lib/order-display";
describe("one consistent order status", () => {
  it("prioritizes refunded over stale review or pending state", () => {
    const order = { status: "Pending", provider_submission_status: "Needs review", api_order_id: null, refunded_at: "2026-01-01" };
    expect(orderDisplayStatus(order)).toBe("Refunded");
    expect(orderSubmissionMessage(order)).toContain("returned to your wallet");
    expect(orderSubmissionMessage(order)).not.toContain("No automatic refund");
  });
  it("shows review rather than stale pending state without claiming a refund", () => {
    const order = { status: "Pending", provider_submission_status: "Needs review", api_order_id: null };
    expect(orderDisplayStatus(order)).toBe("Needs review");
    expect(orderSubmissionMessage(order)).toContain("No automatic refund");
  });
});
