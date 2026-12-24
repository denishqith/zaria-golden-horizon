export const MARKUP = 1.3;

export type PricedService = { selling_rate: number | string; min_order: number; max_order: number };

export function sellingRate(originalRate: number | string, markup: number = MARKUP): number {
  return Math.round(Number(originalRate) * markup);
}

export function isPerItem(service: Pick<PricedService, "min_order" | "max_order">): boolean {
  return service.min_order === 1 && service.max_order === 1;
}

export function orderCharge(quantity: number, rate: number | string, perItem = false): number {
  return Math.round(quantity * Math.round(Number(rate)) / (perItem ? 1 : 1000));
}

export function serviceCharge(quantity: number, service: PricedService): number {
  return orderCharge(quantity, service.selling_rate, isPerItem(service));
}

export function rateUnit(service: Pick<PricedService, "min_order" | "max_order">): string {
  return isPerItem(service) ? "per item" : "per 1,000";
}

export function formatKs(n: number | string | null | undefined): string {
  const value = Number(n ?? 0);
  return `${Math.round(Number.isFinite(value) ? value : 0).toLocaleString("en-US")} Ks`;
}

export const ALL_PLATFORMS = ["All", "TikTok", "Facebook", "Instagram", "YouTube", "Telegram", "Other"] as const;
export type Platform = (typeof ALL_PLATFORMS)[number];
// Only advertise platforms the provider currently sells (no YouTube services exist yet).
export const PLATFORMS: readonly Platform[] = ALL_PLATFORMS.filter((p) => p !== "YouTube");

export function matchesPlatform(text: string, p: Platform): boolean {
  if (p === "All") return true;
  if (p === "Other") {
    return !ALL_PLATFORMS.some((other) => other !== "All" && other !== "Other" && other !== "YouTube" && matchesPlatform(text, other));
  }
  const t = text.toLowerCase();
  if (p === "YouTube") return t.includes("youtube") || t.includes("yt ");
  if (p === "Facebook") return t.includes("facebook") || t.includes("fb ");
  if (p === "Instagram") return t.includes("instagram") || t.includes("ig ");
  return t.includes(p.toLowerCase());
}

export function normalizeStatus(s: string | undefined | null): string {
  const v = (s ?? "").toLowerCase();
  if (v.includes("progress") || v === "processing") return "In progress";
  if (v.includes("complete")) return "Completed";
  if (v.includes("partial")) return "Partial";
  if (v.includes("cancel") || v.includes("refund")) return "Canceled";
  return "Pending";
}

export function buildDescription(s: { type?: unknown; refill?: unknown; cancel?: unknown; dripfeed?: unknown; min?: unknown; max?: unknown; description?: unknown; desc?: unknown }): string {
  const own = s.description ?? s.desc;
  if (own) return String(own);
  const yes = (v: unknown) => v === true || v === 1 || v === "1" || v === "true";
  return [
    `Type: ${s.type ?? "Default"}`,
    `Min: ${Number(s.min ?? 1).toLocaleString()} · Max: ${Number(s.max ?? 0).toLocaleString()}`,
    `Refill: ${yes(s.refill) ? "✅ Yes" : "❌ No"}`,
    `Cancel: ${yes(s.cancel) ? "✅ Yes" : "❌ No"}`,
    `Drip-feed: ${yes(s.dripfeed) ? "✅ Yes" : "❌ No"}`,
  ].join("\n");
}
