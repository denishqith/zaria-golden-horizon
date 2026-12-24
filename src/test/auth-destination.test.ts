import { describe, expect, it } from "vitest";
import { authDestination } from "@/lib/auth-destination";
describe("guest top-up continuation", () => {
  it("returns a signed-in top-up visitor to Add funds", () => expect(authDestination({ topup: true })).toEqual({ to: "/add-funds" }));
  it("keeps normal sign-in destination unchanged", () => expect(authDestination({})).toEqual({ to: "/dashboard" }));
});
