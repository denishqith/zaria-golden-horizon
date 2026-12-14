import { expect, it } from "vitest";
import { canonicalCategory, usefulAverageTime } from "@/lib/service-display";

it("merges near-duplicate categories without removing services", () => {
  expect(canonicalCategory("Telegram Post Views [ Last Post ] မြန်")).toBe("Telegram Post Views [ Last Post ]");
  expect(canonicalCategory("Facebook Story Reactions ᴺᴱᵂ")).toBe("Facebook Story Reactions");
});

it("hides unavailable or impossible zero average times", () => {
  expect(usefulAverageTime("0 minutes")).toBeNull();
  expect(usefulAverageTime("Not enough data")).toBeNull();
  expect(usefulAverageTime("2 hours 15 minutes")).toBe("2 hours 15 minutes");
});
