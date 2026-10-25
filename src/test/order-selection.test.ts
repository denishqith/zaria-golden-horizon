import { describe, expect, it } from "vitest";
import { orderSelectionSearchSchema, resolveOrderSelection } from "@/lib/order-selection";

const service = {
  id: "16ae2e6f-8a02-4a2f-b99d-9fe309447404",
  api_service_id: 123,
  name: "TikTok Views",
  category: "TikTok Views",
  selling_rate: 100,
  min_order: 100,
  max_order: 500000,
};

describe("advisor order selection", () => {
  it("preserves the recommended service and quantity from the order link", () => {
    const search = orderSelectionSearchSchema.parse({ serviceId: service.id, quantity: "150000" });
    const selected = resolveOrderSelection([service], search.serviceId, search.quantity);
    expect(selected.service).toEqual(service);
    expect(selected.quantity).toBe("150000");
    expect(selected.service?.category).toBe("TikTok Views");
  });
  it("does not select a different service when the recommendation is unavailable", () => {
    expect(resolveOrderSelection([service], "missing", 150000)).toEqual({ service: undefined, quantity: "" });
  });
  it("keeps prefilled quantities within the selected service limits", () => {
    expect(resolveOrderSelection([service], service.id, 1).quantity).toBe("100");
    expect(resolveOrderSelection([service], service.id, 600000).quantity).toBe("500000");
  });
  it("ignores invalid order-link values", () => {
    expect(orderSelectionSearchSchema.parse({ serviceId: "bad", quantity: -1 })).toEqual({ serviceId: undefined, quantity: undefined });
  });
});