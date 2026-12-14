const CATEGORY_ALIASES: Record<string, string> = {
  "telegram post views [ last post ] မြန်": "Telegram Post Views [ Last Post ]",
};

export function canonicalCategory(value: string): string {
  const cleaned = value.replace(/\s*ᴺᴱᵂ\s*/g, " ").replace(/\s+/g, " ").trim();
  return CATEGORY_ALIASES[cleaned.toLowerCase()] ?? cleaned;
}

export function usefulAverageTime(value: string | null | undefined): string | null {
  const time = value?.trim() ?? "";
  if (!time || /^(?:-|n\/?a|not enough data|0(?:\.0+)?(?:\s*(?:seconds?|minutes?|hours?|days?))?)$/i.test(time)) return null;
  return time;
}
