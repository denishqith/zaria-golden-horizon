// Server-only: Telegram admin alerts. Never throws — a failed alert must not block orders or top-ups.
export function escapeHtml(s: unknown) {
  return String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export type InlineKeyboard = { text: string; callback_data: string }[][];

/** Calls a Telegram Bot API method with the server-held token. Never throws. */
export async function telegramApi(method: string, body: Record<string, unknown>): Promise<{ ok: boolean; error?: string; result?: unknown }> {
  try {
    const token = process.env["TELEGRAM_BOT_TOKEN"];
    if (!token) return { ok: false, error: "Telegram is not configured" };
    const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      const text = await res.text();
      console.error(`Telegram ${method} failed [${res.status}]: ${text}`);
      return { ok: false, error: `Telegram returned ${res.status}` };
    }
    const json = (await res.json()) as { result?: unknown };
    return { ok: true, result: json.result };
  } catch (e) {
    console.error(`Telegram ${method} failed:`, e);
    return { ok: false, error: "Telegram unreachable" };
  }
}

export async function sendTelegram(text: string, keyboard?: InlineKeyboard): Promise<{ ok: boolean; error?: string }> {
  const token = process.env["TELEGRAM_BOT_TOKEN"];
  const chatId = process.env["TELEGRAM_ADMIN_CHAT_ID"];
  if (!token || !chatId) {
    console.error("Telegram alert skipped: TELEGRAM_BOT_TOKEN or TELEGRAM_ADMIN_CHAT_ID missing");
    return { ok: false, error: "Telegram is not configured" };
  }
  const r = await telegramApi("sendMessage", {
    chat_id: chatId, text, parse_mode: "HTML", disable_web_page_preview: true,
    ...(keyboard ? { reply_markup: { inline_keyboard: keyboard } } : {}),
  });
  return r.error ? { ok: r.ok, error: r.error } : { ok: r.ok };
}

/** Sends a photo (e.g. top-up receipt) with caption + buttons. Falls back to text if photo fails. */
export async function sendTelegramPhoto(photoUrl: string, caption: string, keyboard?: InlineKeyboard): Promise<{ ok: boolean; error?: string }> {
  const token = process.env["TELEGRAM_BOT_TOKEN"];
  const chatId = process.env["TELEGRAM_ADMIN_CHAT_ID"];
  if (!token || !chatId) return { ok: false, error: "Telegram is not configured" };
  const r = await telegramApi("sendPhoto", {
    chat_id: chatId, photo: photoUrl, caption: caption.slice(0, 1024), parse_mode: "HTML",
    ...(keyboard ? { reply_markup: { inline_keyboard: keyboard } } : {}),
  });
  if (r.ok) return { ok: true };
  return sendTelegram(caption, keyboard);
}

export function topupKeyboard(id: string): InlineKeyboard {
  return [[{ text: "✅ Approve", callback_data: `topup:approve:${id}` }, { text: "❌ Reject", callback_data: `topup:reject:${id}` }]];
}

/** Secret Telegram echoes in X-Telegram-Bot-Api-Secret-Token; derived from the bot token so nothing extra is stored. */
export async function webhookSecret(): Promise<string | null> {
  const token = process.env["TELEGRAM_BOT_TOKEN"];
  if (!token) return null;
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`zaria-webhook:${token}`));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
}

export const WEBHOOK_URL = "https://zariaboostmm.pages.dev/api/telegram-webhook";

export async function registerWebhook() {
  const secret = await webhookSecret();
  if (!secret) return { ok: false, error: "Telegram is not configured" };
  return telegramApi("setWebhook", { url: WEBHOOK_URL, secret_token: secret, allowed_updates: ["callback_query"] });
}

export function mmTime(d: string | Date = new Date()) {
  return new Date(d).toLocaleString("en-GB", { timeZone: "Asia/Yangon" });
}

/** After a customer top-up is approved, warn the admin if the provider
 *  balance is low, with the amount to deposit via the provider bot.
 *  Provider deposits have no API, so this is the closest safe automation. */
export async function alertProviderBalanceLow(approvedAmount = 0) {
  try {
    const key = process.env["SOCIALBOOST_API_KEY"];
    if (!key) return;
    const res = await fetch(process.env["SMM_API_URL"] || "https://socialboostmm.com/api/v2", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ key, action: "balance" }),
      signal: AbortSignal.timeout(8000),
    });
    const data = (await res.json()) as { balance?: string | number };
    const balance = Number(data.balance);
    if (!Number.isFinite(balance) || balance >= 10000) return;
    const need = Math.max(10000 - balance, approvedAmount);
    await sendTelegram(
      `⚠️ <b>Provider balance နည်းနေပါတယ်</b>\n` +
      `SocialBoostMM balance: <b>${balance.toLocaleString()} Ks</b>\n` +
      (approvedAmount ? `Customer top-up approve လုပ်ပြီး: ${approvedAmount.toLocaleString()} Ks\n` : "") +
      `Order တွေ မရပ်အောင် အနည်းဆုံး <b>${Math.ceil(need).toLocaleString()} Ks</b> ဖြည့်ပါ။\n` +
      `ငွေသွင်းရန်: https://t.me/SocialBoostMMBot`,
    );
  } catch (e) {
    console.error("Provider balance alert failed:", e);
  }
}
