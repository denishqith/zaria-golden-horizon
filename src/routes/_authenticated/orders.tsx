import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/hooks/use-auth";
import { refreshOrders } from "@/lib/smm.functions";
import { formatKs } from "@/lib/pricing";
import { orderSubmissionMessage, orderDisplayStatus } from "@/lib/order-display";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/orders")({
  head: () => ({
    meta: [
      { title: "Order history — Zaria" },
      { name: "description", content: "Track the status of your Zaria orders." },
      { property: "og:title", content: "Order history — Zaria" },
      { property: "og:description", content: "Track the status of your Zaria orders." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Orders,
});

function Orders() {
  const { user } = useSession();
  const qc = useQueryClient();
  const refresh = useServerFn(refreshOrders);
  const [busy, setBusy] = useState<string | null>(null);
  const { data: orders = [], isLoading } = useQuery({
    queryKey: ["orders", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase.from("orders").select("*").eq("user_id", user!.id).order("created_at", { ascending: false }).limit(200);
      if (error) throw error;
      return data;
    },
  });

  async function run(id: string | null) {
    setBusy(id ?? "all");
    try {
      const r = await refresh({ data: id ? { orderIds: [id] } : {} });
      toast.success(`Checked ${r.checked}, updated ${r.updated}`);
      qc.invalidateQueries({ queryKey: ["orders"] });
    } catch (e: any) {
      toast.error(e?.message ?? "Refresh failed");
    } finally {
      setBusy(null);
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-5 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow leading-[1.9]">Order tracking</p>
          <h1 className="mt-2 text-4xl md:text-5xl">ကိုယ့် Order များ</h1>
          <p className="mt-2 text-sm leading-[1.85] text-muted-foreground">Order အခြေအနေကို ဒီမှာ စစ်နိုင်ပါတယ်။ ပြဿနာရှိရင် Order ID နဲ့ <a className="text-primary underline" href="https://t.me/zariasocialboost" target="_blank" rel="noreferrer">support</a> ကို ဆက်သွယ်ပါ။</p>
        </div>
        <Button variant="outline" onClick={() => run(null)} disabled={!!busy}>
          <RefreshCw className={busy === "all" ? "animate-spin" : ""} /> အခြေအနေ ပြန်စစ်မယ်
        </Button>
      </div>
      <div className="mt-8 space-y-3">
        {isLoading && <p className="text-sm text-muted-foreground">Loading…</p>}
        {!isLoading && orders.length === 0 && <p className="hairline-card p-6 text-sm text-muted-foreground">Order မရှိသေးပါ။</p>}
        {orders.map((o) => (
          <div key={o.id} className="hairline-card grid gap-3 p-5 md:grid-cols-[110px_1fr_90px_110px_110px_40px] md:items-center">
            <div>
              <p className="num text-xs">{o.api_order_id ? `#${o.api_order_id}` : orderDisplayStatus(o) === "Pending" ? "Awaiting confirmation" : "No provider ID"}</p>
              <p className="num text-xs text-muted-foreground">{new Date(o.created_at).toLocaleDateString()}</p>
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm">{o.service_name}</p>
              <a href={o.target_link} target="_blank" rel="noreferrer" className="block truncate text-xs text-muted-foreground hover:underline">{o.target_link}</a>
              {orderSubmissionMessage(o) && <p className="mt-1 text-xs text-muted-foreground">{orderSubmissionMessage(o)}</p>}
            </div>
            <span className="num text-sm">{o.quantity.toLocaleString()}</span>
            <span className="num text-sm">{formatKs(o.total_charge)}</span>
            <StatusBadge status={orderDisplayStatus(o)} />
            <Button variant="ghost" size="icon" onClick={() => run(o.id)} disabled={!!busy || !o.api_order_id} aria-label="Refresh status">
              <RefreshCw className={busy === o.id ? "animate-spin" : ""} />
            </Button>
            <div className="flex gap-2 md:col-span-6">
              <a href="/support" className="rounded-full border px-3 py-1 text-xs">Cancel တောင်းမယ်</a>
              <a href="/support" className="rounded-full border px-3 py-1 text-xs">Refill တောင်းမယ်</a>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
