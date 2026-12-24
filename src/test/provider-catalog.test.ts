import { expect, it } from "vitest";
import { dedupeProviderServices, isDeletedProviderService, providerServiceRow } from "@/lib/provider-catalog";

it("excludes deleted provider services by name or category", () => {
  expect(isDeletedProviderService({ name: "TikTok Views", category: "Deleted Service" })).toBe(true);
  expect(isDeletedProviderService({ name: "DELETED service", category: "TikTok" })).toBe(true);
  expect(isDeletedProviderService({ name: "TikTok Views", category: "TikTok" })).toBe(false);
});

it("retains genuine provider descriptions", () => {
  expect(providerServiceRow({ service: 1, description: "Provider refill policy" }, "now").description).toBe("Provider refill policy");
});

it("retains provider average time without inventing missing times", () => {
  expect(providerServiceRow({ service: 1, average_time: "2 hours 15 minutes" }, "now").average_time).toBe("2 hours 15 minutes");
  expect(providerServiceRow({ service: 2 }, "now").average_time).toBeNull();
});
it("dedupes provider services by API id, last entry wins", () => {
  const { services, duplicatesSkipped } = dedupeProviderServices([
    { service: 1508, name: "Telegram Reaction" },
    { service: 1508, name: "TikTok Views" },
    { service: 1720, name: "TikTok Likes" },
  ]);
  expect(duplicatesSkipped).toBe(1);
  expect(services).toHaveLength(2);
  expect(services.find((s) => s.service === 1508)?.name).toBe("TikTok Views");
});
