export const MARKUP = 1.5;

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

export const PLATFORMS = ["All", "TikTok", "Facebook", "Instagram", "YouTube", "Telegram"] as const;
export type Platform = (typeof PLATFORMS)[number];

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
