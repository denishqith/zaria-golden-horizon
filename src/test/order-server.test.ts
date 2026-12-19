import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ rpc: vi.fn(), from: vi.fn() }));
vi.mock("@tanstack/react-start", () => ({ createServerFn: () => {
  const builder = { middleware: () => builder, inputValidator: () => builder, handler: (fn: unknown) => fn };
  return builder;
} }));
vi.mock("@/integrations/supabase/auth-middleware", () => ({ requireSupabaseAuth: {} }));
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: mocks }));
vi.mock("@supabase/supabase-js", () => ({ createClient: () => mocks }));
vi.mock("@/lib/notify-telegram.server", () => ({ sendTelegram: vi.fn(), escapeHtml: (v: unknown) => String(v), mmTime: () => "test" }));
import { placeOrder } from "@/lib/smm.functions";

type Order = { id: string; service_id: string; provider_submission_status: string; status: string };
const baseOrder: Order = { id: "order", service_id: "service", provider_submission_status: "Reserved", status: "Pending" };
const submit = placeOrder as unknown as (args: { data: { serviceId: string; link: string; quantity: number; requestId: string }; context: { userId: string } }) => Promise<Order>;
const args = { data: { serviceId: "service", link: "https://example.com/test", quantity: 1000, requestId: "request" }, context: { userId: "test-user" } };

describe("order server boundary (provider mocked; no real orders)", () => {
  beforeEach(async () => {
    vi.resetAllMocks();
    vi.stubEnv("SOCIALBOOST_API_KEY", "local-test-only");
    vi.stubGlobal("fetch", vi.fn());
    await import("@/integrations/supabase/client.server");
    mocks.from.mockImplementation((table: string) => {
      const chain = { select: () => chain, eq: () => chain,
        single: async () => ({ data: table === "services" ? { api_service_id: 30 } : baseOrder, error: null }),
        maybeSingle: async () => ({ data: { email: "test@example.com" }, error: null }) };
      return chain;
    });
  });
  it.each(["Quantity is outside the allowed range", "Insufficient balance"])("rejects %s before provider submission or another write", async (message) => {
    mocks.rpc.mockResolvedValue({ data: null, error: { message } });
    await expect(submit(args)).rejects.toThrow(message === "Insufficient balance" ? "Balance မလောက်ပါ" : message);
    expect(mocks.rpc).toHaveBeenCalledTimes(1);
    expect(mocks.rpc).toHaveBeenCalledWith("reserve_order", expect.objectContaining({ _user: "test-user" }));
    expect(fetch).not.toHaveBeenCalled();
    expect(mocks.from).not.toHaveBeenCalled();
  });
  it("sends only one provider request when concurrent submissions share a reservation", async () => {
    let claimed = false;
    mocks.rpc.mockImplementation(async (name: string) => {
      if (name === "reserve_order") return { data: { order: baseOrder }, error: null };
      if (name === "claim_order_submission") { const first = !claimed; claimed = true; return { data: first, error: null }; }
      return { data: { ...baseOrder, provider_submission_status: "Accepted" }, error: null };
    });
    vi.mocked(fetch).mockImplementation(async () => new Response(JSON.stringify({ order: 123 })));
    await Promise.all([submit(args), submit(args)]);
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(mocks.rpc.mock.calls.filter(([name]) => name === "complete_order_submission")).toHaveLength(1);
  });
  it("does not re-send an accepted reservation on refresh/retry", async () => {
    mocks.rpc.mockResolvedValue({ data: { order: { ...baseOrder, provider_submission_status: "Accepted" } }, error: null });
    await submit(args);
    expect(fetch).not.toHaveBeenCalled();
    expect(mocks.rpc).toHaveBeenCalledTimes(1);
  });
  it("returns the explicit refunded outcome after a provider rejection", async () => {
    mocks.rpc.mockImplementation(async (name: string) => ({ error: null, data: name === "reserve_order" ? { order: baseOrder } : name === "claim_order_submission" ? true : { ...baseOrder, status: "Refunded" } }));
    vi.mocked(fetch).mockResolvedValue(new Response(JSON.stringify({ error: "Rejected test order" })));
    expect((await submit(args)).status).toBe("Refunded");
    expect(mocks.rpc).toHaveBeenCalledWith("reject_order_and_refund", expect.objectContaining({ _order: "order" }));
  });
  it("marks ambiguous network outcomes for review without refunding or re-sending", async () => {
    mocks.rpc.mockImplementation(async (name: string) => ({ error: null, data: name === "reserve_order" ? { order: baseOrder } : name === "claim_order_submission" ? true : { ...baseOrder, status: "Needs review" } }));
    vi.mocked(fetch).mockRejectedValue(new Error("test connection lost"));
    expect((await submit(args)).status).toBe("Needs review");
    expect(mocks.rpc.mock.calls.some(([name]) => name === "reject_order_and_refund")).toBe(false);
    expect(fetch).toHaveBeenCalledTimes(1);
  });
});