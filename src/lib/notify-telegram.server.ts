// Server-only: Telegram admin alerts. Never throws — a failed alert must not block orders or top-ups.
export function escapeHtml(s: unknown) {
  return String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export async function sendTelegram(text: string): Promise<{ ok: boolean; error?: string }> {
  try {
    const token = process.env["TELEGRAM_BOT_TOKEN"];
    const chatId = process.env["TELEGRAM_ADMIN_CHAT_ID"];
    if (!token || !chatId) {
      console.error("Telegram alert skipped: TELEGRAM_BOT_TOKEN or TELEGRAM_ADMIN_CHAT_ID missing");
      return { ok: false, error: "Telegram is not configured" };
    }
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text, parse_mode: "HTML", disable_web_page_preview: true }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      const body = await res.text();
      console.error(`Telegram alert failed [${res.status}]: ${body}`);
      return { ok: false, error: `Telegram returned ${res.status}` };
    }
    return { ok: true };
  } catch (e) {
    console.error("Telegram alert failed:", e);
    return { ok: false, error: "Telegram unreachable" };
  }
}

export function mmTime(d: string | Date = new Date()) {
  return new Date(d).toLocaleString("en-GB", { timeZone: "Asia/Yangon" });
}
