import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { normalizeStatus, MARKUP } from "@/lib/pricing";
import { dedupeProviderServices, isDeletedProviderService, isPurchasableService, providerServiceRow, type ProviderService } from "@/lib/provider-catalog";
import { serviceInput, walletInput, orderStatusInput } from "@/lib/admin-validation";

class ProviderRejectedError extends Error {}

async function smm(params: Record<string, string | number>) {
  const url = process.env["SMM_API_URL"] || "https://socialboostmm.com/api/v2";
  const key = process.env["SOCIALBOOST_API_KEY"];
  if (!key) throw new Error("Provider API key is not configured");
  const body = new URLSearchParams({ key, ...Object.fromEntries(Object.entries(params).map(([k, v]) => [k, String(v)])) });
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  const text = await res.text();
  let data: any;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error(`Provider returned an invalid response (${res.status})`);
  }
  if (data && typeof data === "object" && !Array.isArray(data) && data.error) throw new ProviderRejectedError(String(data.error));
  return data;
}

async function assertAdmin(supabase: any, userId: string) {
  const { data, error } = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });
  if (error || !data) throw new Error("Admins only");
}

async function admin() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

// Markup percent lives in app_settings (migration 0007). Until that table
// exists, fall back to the historical 30% so sync/admin keep working.
async function markupPercent(db: any): Promise<number> {
  try {
    const { data, error } = await db.from("app_settings").select("value").eq("key", "markup_percent").maybeSingle();
    const value = Number(data?.value);
    if (!error && data?.value != null && Number.isFinite(value) && value >= 0 && value <= 200) return value;
  } catch { /* table not created yet */ }
  return (MARKUP - 1) * 100;
}

export const getMarkupSetting = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase, context.userId);
    return { markupPercent: await markupPercent(await admin()) };
  });

export const setMarkupSetting = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ markupPercent: z.number().min(0).max(200) }).parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const db: any = await admin();
    const { error } = await db.from("app_settings").upsert(
      { key: "markup_percent", value: data.markupPercent, updated_at: new Date().toISOString() },
      { onConflict: "key" },
    );
    if (error) throw new Error("Markup setting is not available yet — apply database migration 0007 first.");
    // Reprice from original_rate at the new markup. No wallet/order rows change.
    const markup = 1 + data.markupPercent / 100;
    const all: Record<string, unknown>[] = [];
    for (let from = 0; ; from += 1000) {
      const { data: rows, error: listError } = await db.from("services")
        .select("*").is("deleted_at", null).range(from, from + 999);
      if (listError) throw new Error(listError.message);
      all.push(...(rows ?? []));
      if (!rows || rows.length < 1000) break;
    }
    const repriced = all.map((s) => ({ ...s, selling_rate: Math.round(Number(s.original_rate) * markup) }));
    for (let i = 0; i < repriced.length; i += 500) {
      const { error } = await db.from("services").upsert(repriced.slice(i, i + 500), { onConflict: "id" });
      if (error) throw new Error(error.message);
    }
    return { markupPercent: data.markupPercent };
  });

export const syncServices = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase, context.userId);
    const list = await smm({ action: "services" });
    if (!Array.isArray(list)) throw new Error("Unexpected services response");
    const { services: active, duplicatesSkipped } = dedupeProviderServices(
      (list as ProviderService[]).filter(s => !isDeletedProviderService(s)),
    );
    const { fetchProviderDetails } = await import("@/lib/provider-details.server");
    const { details, unavailableDescriptions } = await fetchProviderDetails(active.map(s => Number(s.service)));
    const db = await admin();
    const markup = 1 + (await markupPercent(db)) / 100;
    const rows = active.map(s => {
      const detail = details.get(Number(s.service));
      return providerServiceRow({ ...s, description: detail?.description ?? s.description ?? null, average_time: detail?.average_time ?? s.average_time }, new Date().toISOString(), markup);
    });
    const existingRows: { api_service_id: number; deleted_at: string | null; admin_customized: boolean; description: string | null }[] = [];
    for (let from = 0; ; from += 1000) {
      const { data: existing, error } = await db.from("services").select("api_service_id, deleted_at, admin_customized, description").range(from, from + 999);
      if (error) throw new Error(error.message);
      existingRows.push(...(existing ?? []));
      if (!existing || existing.length < 1000) break;
    }
    const existingById = new Map(existingRows.map(s => [s.api_service_id, s]));
    for (const row of rows) {
      if (!row.description) row.description = existingById.get(row.api_service_id)?.description ?? null;
    }
    const existingIds = new Set(existingRows.map(s => s.api_service_id));
    const upsertRows = rows;
    const inserted = rows.filter(s => !existingIds.has(s.api_service_id)).length;
    const updated = upsertRows.length - inserted;
    for (let i = 0; i < upsertRows.length; i += 500) {
      const { error } = await db.from("services").upsert(upsertRows.slice(i, i + 500), { onConflict: "api_service_id" });
      if (error) throw new Error(error.message);
    }
    const providerIds = new Set(list.map(s => Number(s.service)));
    const deletedIds = new Set(list.filter(isDeletedProviderService).map(s => Number(s.service)));
    const removedIds = existingRows
      .filter(s => s.api_service_id > 0 && (!providerIds.has(s.api_service_id) || deletedIds.has(s.api_service_id)))
      .map(s => s.api_service_id);
    const removed = existingRows.filter(s => s.api_service_id > 0 && !s.deleted_at && removedIds.includes(s.api_service_id)).length;
    const retiredAt = new Date().toISOString();
    for (let i = 0; i < removedIds.length; i += 500) {
      const { error } = await db.from("services").update({ is_active: false, deleted_at: retiredAt, updated_at: retiredAt }).in("api_service_id", removedIds.slice(i, i + 500));
      if (error) throw new Error(error.message);
    }
    const { count: activeTotal, error: countError } = await db.from("services").select("id", { count: "exact", head: true }).eq("is_active", true).is("deleted_at", null);
    if (countError) throw new Error(countError.message);
    return { count: rows.length, providerTotal: list.length, inserted, updated, removed, deletedSkipped: deletedIds.size, duplicatesSkipped, activeTotal: activeTotal ?? 0, unavailableDescriptions };
  });

export const providerBalance = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase, context.userId);
    const data = await smm({ action: "balance" });
    return { balance: String(data.balance ?? "0"), currency: String(data.currency ?? "") };
  });

export const getMyOrders = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const all = [];
    for (let from = 0; ; from += 1000) {
      const { data, error } = await context.supabase.from("orders").select("*").eq("user_id", context.userId)
        .order("created_at", { ascending: false }).order("id").range(from, from + 999);
      if (error) throw new Error(error.message);
      all.push(...(data ?? []));
      if (!data || data.length < 1000) break;
    }
    return all;
  });

export const placeOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z.object({ serviceId: z.string().uuid(), link: z.string().trim().min(4).max(500), quantity: z.number().int().positive(), requestId: z.string().uuid() }).parse(d),
  )
  .handler(async ({ data, context }) => {
    // No service-role key on Cloudflare (Lovable Cloud does not expose it):
    // use the signed-in user's JWT. Migration 0008 provides owner-only RPCs
    // that derive the user from auth.uid() and guard the submission
    // lifecycle with a one-time token only this server call receives.
    const db: any = context.supabase;
    // Fail before reserving/deducting if the provider key is missing.
    const { data: svc, error: serviceError } = await db.from("services")
      .select("api_service_id").eq("id", data.serviceId).eq("is_active", true).is("deleted_at", null).maybeSingle();
    if (serviceError) throw new Error(serviceError.message);
    if (!svc) throw new Error("Service not available");
    if (svc.api_service_id >= 0 && !process.env["SOCIALBOOST_API_KEY"]) {
      throw new Error("Provider API key is not configured on the server yet. No balance was deducted — please contact support.");
    }
    const { data: reservedJson, error: reserveError } = await db.rpc("reserve_and_claim_order_as_user", {
      _service: data.serviceId, _link: data.link, _quantity: data.quantity, _request: data.requestId,
    });
    if (reserveError) {
      if (/insufficient balance/i.test(reserveError.message)) throw new Error("Balance မလောက်ပါ။ ကျေးဇူးပြုပြီး အရင် Top up လုပ်ပါ။");
      if (/reserve_and_claim_order_as_user|schema cache|does not exist/i.test(reserveError.message)) {
        throw new Error("Order system update is not applied yet (database migration 0008). No balance was deducted — please contact support.");
      }
      throw new Error(reserveError.message);
    }
    const reserved = reservedJson as { order: any; newlyReserved: boolean; claimed: boolean; token: string | null };
    let order = reserved.order;
    if (["Accepted", "Rejected", "Needs review"].includes(order.provider_submission_status)) return order;
    if (!reserved.claimed || !reserved.token) {
      // Another submission for this request is already in flight.
      const { data: current } = await db.from("orders").select("*").eq("id", order.id).single();
      return current ?? order;
    }
    const token = reserved.token;

    try {
      let apiOrderId = "";
      const apiServiceId = order.api_service_id ?? svc.api_service_id;
      if (apiServiceId != null && apiServiceId >= 0) {
        const res = await smm({ action: "add", service: apiServiceId, link: data.link, quantity: data.quantity });
        if (!res.order) throw new Error("Provider did not return an order ID");
        apiOrderId = String(res.order);
      }
      const { data: completedJson, error: completeError } = await db.rpc("complete_order_submission_as_user", { _order: order.id, _provider_id: apiOrderId, _token: token });
      if (completeError) throw completeError;
      order = completedJson;
      try {
        const { sendTelegram, escapeHtml: h, mmTime } = await import("@/lib/notify-telegram.server");
        const { data: p } = await db.from("profiles").select("full_name,email").eq("id", context.userId).maybeSingle();
        await sendTelegram(
          `🛒 <b>New order</b>\nService: ${h(order.service_name)}\nQuantity: ${Number(order.quantity).toLocaleString()}\nTotal: ${h(Number(order.total_charge).toLocaleString())} Ks\nLink: ${h(order.target_link)}\nUser: ${h(p?.full_name || "—")} (${h(p?.email)})\nStatus: Pending\nTime: ${mmTime(order.created_at)}`,
        );
      } catch (e) { console.error("Order alert failed:", e); }
      return order;
    } catch (e) {
      if (e instanceof ProviderRejectedError) {
        const { data: refundedJson, error: refundError } = await db.rpc("reject_order_and_refund_as_user", { _order: order.id, _message: "Provider rejected the order; wallet refunded.", _token: token });
        if (!refundError) return refundedJson;
        console.error("Order refund failed:", refundError);
      }
      const { data: reviewJson, error: reviewError } = await db.rpc("mark_order_needs_review_as_user", {
        _order: order.id,
        _message: e instanceof ProviderRejectedError ? "Provider rejected the order, but the refund needs review." : "Provider response was unclear; no automatic refund was made.",
        _token: token,
      });
      if (!reviewError) return reviewJson;
      console.error("Could not mark order for review:", reviewError);
      throw new Error("Order needs review. Please contact support before trying again.");
    }
  });

export const notifyNewTopup = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    try {
      const { data: t } = await context.supabase.from("topups").select("*").eq("id", data.id).eq("user_id", context.userId).maybeSingle();
      if (!t || t.status !== "Pending") return { ok: false };
      const { sendTelegram, sendTelegramPhoto, topupKeyboard, escapeHtml: h, mmTime } = await import("@/lib/notify-telegram.server");
      const { data: p } = await context.supabase.from("profiles").select("full_name,email").eq("id", context.userId).maybeSingle();
      const text = `💰 <b>New top-up pending approval</b>\nAmount: ${h(Number(t.amount).toLocaleString())} Ks\nMethod: ${h(t.payment_method)}\nTxn last 6: ${h(t.transaction_last_6_digits)}\nUser: ${h(p?.full_name || "—")} (${h(p?.email)})\nStatus: Pending\nTime: ${mmTime(t.created_at)}`;
      let sent = false;
      if (t.screenshot_url) {
        const { data: s } = await context.supabase.storage.from("receipts").createSignedUrl(t.screenshot_url, 600);
        if (s?.signedUrl) { await sendTelegramPhoto(s.signedUrl, text, topupKeyboard(t.id)); sent = true; }
      }
      if (!sent) await sendTelegram(text, topupKeyboard(t.id));
    } catch (e) { console.error("Top-up alert failed:", e); }
    return { ok: true };
  });

export const sendTestTelegram = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { sendTelegram, registerWebhook, mmTime, alertProviderBalanceLow } = await import("@/lib/notify-telegram.server");
    const first = await sendTelegram(`✅ <b>Zaria test alert</b>\nTelegram notifications are working.\nTime: ${mmTime()}`);
    if (!first.ok) return first;
    await alertProviderBalanceLow(0);
    const hook = await registerWebhook();
    if (!hook.ok) return { ok: false, error: `Test sent, but button setup failed: ${hook.error}` };
    return sendTelegram(
      `🧪 <b>[TEST] New top-up pending approval</b>\nAmount: 1,000 Ks\nMethod: KBZPay\nTxn last 6: 000000\nUser: Demo (demo@example.com)\nStatus: Pending\nTime: ${mmTime()}\n\n<i>Demo only — tapping these buttons changes no real top-up.</i>`,
      [[{ text: "✅ Approve", callback_data: "test:approve" }, { text: "❌ Reject", callback_data: "test:reject" }]],
    );
  });

export const refreshOrders = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ orderIds: z.array(z.string().uuid()).max(100).optional() }).parse(d))
  .handler(async ({ data, context }) => {
    // RLS limits this to the caller's orders (or all for admins)
    let q = context.supabase.from("orders").select("id, api_order_id, status").not("api_order_id", "is", null).or("provider_submission_status.eq.Accepted,provider_submission_status.is.null");
    if (data.orderIds?.length) q = q.in("id", data.orderIds);
    else q = q.in("status", ["Pending", "In progress"]).limit(100);
    const { data: orders, error } = await q;
    if (error) throw new Error(error.message);
    const db = await admin();
    let updated = 0;
    for (const o of orders ?? []) {
      if (!o.api_order_id) continue;
      try {
        const res = await smm({ action: "status", order: o.api_order_id });
        const status = normalizeStatus(res.status);
        if (status !== o.status) {
          const { error: updateError } = await db.from("orders").update({ status }).eq("id", o.id);
          if (updateError) throw updateError;
          updated++;
        }
      } catch {
        /* skip single failure */
      }
    }
    return { checked: orders?.length ?? 0, updated };
  });

export const reviewTopup = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid(), approve: z.boolean() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const db = await admin();
    const { data: topup } = await db.from("topups").select("amount").eq("id", data.id).maybeSingle();
    const { error } = await db.rpc("admin_review_topup", { _id: data.id, _approve: data.approve, _admin: context.userId });
    if (error) throw new Error(error.message);
    if (data.approve) {
      const { alertProviderBalanceLow } = await import("@/lib/notify-telegram.server");
      await alertProviderBalanceLow(Number(topup?.amount ?? 0));
    }
    return { ok: true };
  });

export const adjustUserBalance = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => walletInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const db = await admin();
    const { data: nb, error } = await db.rpc("admin_adjust_wallet", { _user: data.userId, _delta: data.delta, _admin: context.userId, _note: data.note });
    if (error) throw new Error(error.message);
    return { balance: nb };
  });

export const toggleService = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid(), active: z.boolean() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const db = await admin();
    const { error } = await db.from("services").update({ is_active: data.active, admin_customized: true }).eq("id", data.id).is("deleted_at", null);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const receiptUrl = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ path: z.string().min(1) }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: s, error } = await context.supabase.storage.from("receipts").createSignedUrl(data.path, 600);
    if (error) throw new Error(error.message);
    return { url: s.signedUrl };
  });

export const adminDashboard = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  await assertAdmin(context.supabase, context.userId);
  const db = await admin();
  const { data, error } = await db.rpc("admin_dashboard");
  if (error) throw new Error(error.message);
  return data as { revenue: number; pendingTopups: number; orders: number; activeServices: number };
});

export const updateOrderStatus = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => orderStatusInput.parse(d)).handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const db = await admin();
    const { data: row, error } = await db.from("orders").update({ status: data.status }).eq("id", data.id).select("id").single();
    if (error || !row) throw new Error(error?.message ?? "Order not found");
    return { ok: true };
  });

export const saveService = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => serviceInput.parse(d)).handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const db = await admin();
    const { id, platform, api_service_id, ...fields } = data;
    const category = fields.category.toLowerCase().startsWith(platform.toLowerCase()) ? fields.category : `${platform} | ${fields.category}`;
    const row = {
      ...fields,
      ...(id ? {} : { original_rate: fields.selling_rate / (1 + (await markupPercent(db)) / 100) }),
      category,
      admin_customized: true,
      updated_at: new Date().toISOString(),
      ...(api_service_id !== undefined ? { api_service_id } : {}),
    };
    const result = id ? await db.from("services").update(row).eq("id", id).is("deleted_at", null).select("id").single()
      : await db.from("services").insert(row).select("id").single();
    if (result.error) throw new Error(result.error.message);
    return result.data;
  });

export const deleteService = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d)).handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const db = await admin();
    const { error } = await db.from("services").update({ deleted_at: new Date().toISOString(), is_active: false, admin_customized: true }).eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const recommendServices = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ goal: z.string().trim().min(5).max(1000) }).parse(d))
  .handler(async ({ data, context }) => {
    const all: any[] = [];
    for (let from = 0; ; from += 1000) {
      const { data: rows, error } = await context.supabase
        .from("services")
        .select("id, api_service_id, name, category, selling_rate, min_order, max_order")
        .eq("is_active", true)
        .is("deleted_at", null)
        .range(from, from + 999);
      if (error) throw new Error(error.message);
      all.push(...(rows ?? []).filter(s => !isDeletedProviderService(s)));
      if (!rows || rows.length < 1000) break;
    }
    if (!all.length) throw new Error("No services available yet");
    const { recommendFromCatalog } = await import("@/lib/recommend.server");
    let out;
    try {
      out = await recommendFromCatalog(data.goal, all);
    } catch (e: any) {
      const status = e?.statusCode ?? e?.status;
      if (status === 429) throw new Error("Too many requests. Please try again in a moment.");
      if (status === 402) throw new Error("AI credits are used up. Please contact the admin.");
      console.error(e);
      throw new Error("Could not get recommendations right now.");
    }
    const byApi = new Map(all.map((s) => [s.api_service_id, s]));
    const picks = (out.picks ?? [])
      .map((p) => {
        const s = byApi.get(Number(p.id));
        if (!s) return null;
        const q = Math.min(Math.max(Number(p.suggested_quantity) || s.min_order, s.min_order), s.max_order);
        return { service: s, reason: String(p.reason ?? ""), quantity: q };
      })
      .filter(Boolean) as { service: any; reason: string; quantity: number }[];
    return { summary: String(out.summary ?? ""), picks };
  });

export const uploadReceipt = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ name: z.string().max(120), type: z.enum(["image/jpeg","image/png","image/webp"]), base64: z.string().max(7000000) }).parse(d))
  .handler(async ({ data, context }) => {
    const bytes = Uint8Array.from(atob(data.base64), c => c.charCodeAt(0));
    if (bytes.length > 5*1024*1024) throw new Error("Receipt must be under 5 MB");
    const magic = data.type==="image/jpeg" ? bytes[0]===0xff&&bytes[1]===0xd8 : data.type==="image/png" ? bytes[0]===0x89&&bytes[1]===0x50 : bytes[0]===0x52&&bytes[8]===0x57;
    if (!magic) throw new Error("Receipt file type does not match its contents");
    const ext = data.type==="image/jpeg"?"jpg":data.type==="image/png"?"png":"webp";
    const path = `${context.userId}/${crypto.randomUUID()}.${ext}`;
    const db = await admin();
    const { error } = await db.storage.from("receipts").upload(path, bytes, { contentType: data.type });
    if (error) throw error;
    return { path };
  });
