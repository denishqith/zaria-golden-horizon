export const MARKUP = 1.1;

export function sellingRate(originalRate: number | string): number {
  return Math.round(Number(originalRate) * MARKUP * 10000) / 10000;
}

export function orderCharge(quantity: number, ratePer1000: number | string): number {
  return Math.round((quantity / 1000) * Number(ratePer1000) * 100) / 100;
}

export function formatKs(n: number | string | null | undefined): string {
  const v = Number(n ?? 0);
  return `${v.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 2 })} Ks`;
}

export const ALL_PLATFORMS = ["All", "TikTok", "Facebook", "Instagram", "YouTube", "Telegram"] as const;
export type Platform = (typeof ALL_PLATFORMS)[number];
// Only advertise platforms the provider currently sells (no YouTube services exist yet).
export const PLATFORMS: readonly Platform[] = ALL_PLATFORMS.filter((p) => p !== "YouTube");

export function matchesPlatform(text: string, p: Platform): boolean {
  if (p === "All") return true;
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
