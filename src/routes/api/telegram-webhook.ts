import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const updateSchema = z.object({
  callback_query: z.object({
    id: z.string(),
    from: z.object({ id: z.number() }),
    data: z.string().max(100).optional(),
    message: z.object({ message_id: z.number(), chat: z.object({ id: z.number() }), text: z.string().optional() }).optional(),
  }).optional(),
}).passthrough();

const ok = () => Response.json({ ok: true });

export const Route = createFileRoute("/api/telegram-webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const tg = await import("@/lib/notify-telegram.server");
        const expected = await tg.webhookSecret();
        const got = request.headers.get("X-Telegram-Bot-Api-Secret-Token") ?? "";
        if (!expected || got.length !== expected.length || got !== expected) return new Response("Unauthorized", { status: 401 });

        const parsed = updateSchema.safeParse(await request.json().catch(() => null));
        const cq = parsed.success ? parsed.data.callback_query : undefined;
        if (!cq) return ok();

        const answer = (text: string) => tg.telegramApi("answerCallbackQuery", { callback_query_id: cq.id, text });
        const adminChat = process.env["TELEGRAM_ADMIN_CHAT_ID"];
        if (!adminChat || String(cq.from.id) !== adminChat) {
          await answer("Only the admin can do this");
          return ok();
        }

        const finish = async (label: string) => {
          if (!cq.message) return;
          await tg.telegramApi("editMessageText", {
            chat_id: cq.message.chat.id, message_id: cq.message.message_id, parse_mode: "HTML",
            text: `${tg.escapeHtml(cq.message.text ?? "")}\n\n<b>${label}</b> · ${tg.mmTime()}`,
            reply_markup: { inline_keyboard: [] },
          });
        };

        const data = cq.data ?? "";
        const test = /^test:(approve|reject)$/.exec(data);
        if (test) {
          await answer("Test button works");
          await finish(`${test[1] === "approve" ? "✅ Approve" : "❌ Reject"} test button works — no real top-up changed`);
          return ok();
        }

        const m = /^topup:(approve|reject):([0-9a-f-]{36})$/.exec(data);
        if (!m) { await answer("Unknown action"); return ok(); }
        const approve = m[1] === "approve";

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        // Same audited function the Admin panel uses; it still requires an admin account id.
        const { data: role } = await supabaseAdmin.from("user_roles").select("user_id").eq("role", "admin").order("id").limit(1).maybeSingle();
        if (!role) { await answer("No admin account found"); return ok(); }
        const { data: topup } = await supabaseAdmin.from("topups").select("amount").eq("id", m[2]!).maybeSingle();
        const { error } = await supabaseAdmin.rpc("admin_review_topup", { _id: m[2]!, _approve: approve, _admin: role.user_id });
        if (error) {
          await answer(error.message.slice(0, 180));
          if (error.message.includes("already reviewed")) await finish("ℹ️ Already reviewed");
          return ok();
        }
        await answer(approve ? "Approved" : "Rejected");
        await finish(approve ? "✅ Approved" : "❌ Rejected");
        if (approve) await tg.alertProviderBalanceLow(Number(topup?.amount ?? 0));
        return ok();
      },
    },
  },
});
