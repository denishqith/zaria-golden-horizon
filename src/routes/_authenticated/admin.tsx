import { createFileRoute, redirect } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Copy } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { adminDashboard, getMarkupSetting, providerBalance, receiptUrl, reviewTopup, sendTestTelegram, setMarkupSetting, syncServices, updateOrderStatus } from "@/lib/smm.functions";
import { ORDER_STATUSES } from "@/lib/admin-validation";
import { formatKs } from "@/lib/pricing";
import { orderSubmissionMessage, orderDisplayStatus } from "@/lib/order-display";
import { StatusBadge } from "@/components/StatusBadge";
import { AdminUsers, useAdminUsers } from "@/components/AdminUsers";
import { AdminServices } from "@/components/AdminServices";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RowsSkeleton } from "@/components/LoadingSkeleton";
import { CountUp } from "@/components/CountUp";

export const Route = createFileRoute("/_authenticated/admin")({
  beforeLoad: async () => {
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) throw redirect({ to: "/auth" });
    const { data, error } = await supabase.rpc("has_role", { _user_id: u.user.id, _role: "admin" });
    if (error || !data) throw redirect({ to: "/dashboard" });
  },
  head: () => ({
    meta: [
      { title: "Admin — Zaria" },
      { name: "description", content: "Zaria administration." },
      { property: "og:title", content: "Admin — Zaria" },
      { property: "og:description", content: "Zaria administration." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Admin,
});

function Admin() {
  const qc = useQueryClient();
  const sync = useServerFn(syncServices);
  const getBal = useServerFn(providerBalance);
  const getDash = useServerFn(adminDashboard);
  const [syncing, setSyncing] = useState(false);
  const testTg = useServerFn(sendTestTelegram);
  const [testing, setTesting] = useState(false);
  const bal = useQuery({ queryKey: ["provider-balance"], queryFn: () => getBal(), retry: false });
  const getMarkup = useServerFn(getMarkupSetting);
  const saveMarkup = useServerFn(setMarkupSetting);
  const markup = useQuery({ queryKey: ["markup-setting"], queryFn: () => getMarkup(), retry: false });
  const [markupInput, setMarkupInput] = useState("");
  const [savingMarkup, setSavingMarkup] = useState(false);
  async function doSaveMarkup() {
    const value = Number(markupInput || markup.data?.markupPercent);
    if (!Number.isFinite(value) || value < 0 || value > 200) { toast.error("Markup must be between 0% and 200%"); return; }
    setSavingMarkup(true);
    try {
      await saveMarkup({ data: { markupPercent: value } });
      toast.success(`Markup set to ${value}% — prices updated`);
      qc.invalidateQueries({ queryKey: ["markup-setting"] });
      qc.invalidateQueries({ queryKey: ["services"] });
      qc.invalidateQueries({ queryKey: ["admin-services"] });
    } catch (e: any) {
      toast.error(e?.message ?? "Could not save markup");
    } finally { setSavingMarkup(false); }
  }
  const dash = useQuery({ queryKey: ["admin-dashboard"], queryFn: () => getDash(), retry: false });

  async function doSync() {
    setSyncing(true);
    try {
      const r = await sync();
      toast.success(`Sync API: ${r.providerTotal} received · ${r.inserted} added · ${r.updated} updated · ${r.removed} removed · ${r.deletedSkipped} deleted skipped${r.duplicatesSkipped ? ` · ${r.duplicatesSkipped} duplicates skipped` : ""}`);
      if (r.unavailableDescriptions) toast.warning(`Provider descriptions could not be retrieved for ${r.unavailableDescriptions} ${r.unavailableDescriptions === 1 ? "service" : "services"}.`);
      qc.invalidateQueries({ queryKey: ["services"] });
      qc.invalidateQueries({ queryKey: ["admin-services"] });
      qc.invalidateQueries({ queryKey: ["admin-dashboard"] });
    } catch (e: any) {
      toast.error(e?.message ?? "Sync failed");
    } finally {
      setSyncing(false);
    }
  }

  const stats = [
    { label: "Total revenue", value: dash.data ? formatKs(dash.data.revenue) : "…" },
    { label: "Pending top-ups", value: dash.data ? String(dash.data.pendingTopups) : "…" },
    { label: "Total orders", value: dash.data ? String(dash.data.orders) : "…" },
    { label: "Active services", value: dash.data ? String(dash.data.activeServices) : "…" },
  ];

  return (
    <main className="mx-auto w-full min-w-0 max-w-6xl px-5 py-10">
      <p className="eyebrow">Admin</p>
      <h1 className="mt-2 text-4xl md:text-5xl">Control room</h1>

      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="hairline-card min-w-0 p-4 sm:p-5">
            <p className="eyebrow min-h-8 break-words sm:min-h-0">{s.label}</p>
            <p className="num mt-3 break-words text-xl sm:text-2xl"><CountUp text={dash.error ? "Unavailable" : s.value} /></p>
          </div>
        ))}
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div className="hairline-card min-w-0 p-5">
          <p className="eyebrow">Provider balance · SocialBoostMm</p>
           <p className="num mt-3 break-words text-2xl">
            <CountUp text={bal.isLoading ? "…" : bal.error ? "Unavailable" : `${Math.round(Number(bal.data?.balance ?? 0)).toLocaleString("en-US")} ${bal.data?.currency ?? ""}`} />
          </p>
        </div>
        <div className="hairline-card flex min-w-0 flex-col justify-between gap-3 p-5">
          <p className="eyebrow">Catalogue</p>
          <Button className="h-auto min-h-10 w-full whitespace-normal px-3 py-2 text-center" onClick={doSync} disabled={syncing}>{syncing ? "Syncing…" : `Sync API (+${markup.data?.markupPercent ?? 30}% markup)`}</Button>
          <div className="flex items-center gap-2">
            <Input aria-label="Markup percent" type="number" min={0} max={200} step="any" className="num" placeholder={markup.data ? String(markup.data.markupPercent) : "30"} value={markupInput} onChange={(e) => setMarkupInput(e.target.value)} />
            <span className="text-sm text-muted-foreground">% markup</span>
            <Button variant="outline" onClick={doSaveMarkup} disabled={savingMarkup}>{savingMarkup ? "Saving…" : "Save markup"}</Button>
          </div>
          <Button variant="outline" className="h-auto min-h-10 w-full whitespace-normal px-3 py-2" disabled={testing} onClick={async () => { setTesting(true); try { const r = await testTg(); if (r.ok) toast.success("Test message sent to Telegram"); else toast.error(r.error ?? "Telegram failed"); } catch (e: any) { toast.error(e?.message ?? "Telegram failed"); } finally { setTesting(false); } }}>{testing ? "Sending…" : "Send test Telegram message"}</Button>
        </div>
      </div>

      <Tabs defaultValue="topups" className="mt-10 min-w-0">
        <TabsList className="grid h-auto w-full grid-cols-2 gap-1 sm:grid-cols-4">
          <TabsTrigger className="min-h-10 min-w-0" value="topups">Top-ups</TabsTrigger>
          <TabsTrigger className="min-h-10 min-w-0" value="orders">Orders</TabsTrigger>
          <TabsTrigger className="min-h-10 min-w-0" value="users">Users</TabsTrigger>
          <TabsTrigger className="min-h-10 min-w-0" value="services">Services</TabsTrigger>
        </TabsList>
        <TabsContent value="topups"><Topups /></TabsContent>
        <TabsContent value="orders"><AllOrders /></TabsContent>
        <TabsContent value="users"><AdminUsers /></TabsContent>
        <TabsContent value="services"><AdminServices /></TabsContent>
      </Tabs>
    </main>
  );
}

function Topups() {
  const qc = useQueryClient();
  const review = useServerFn(reviewTopup);
  const getUrl = useServerFn(receiptUrl);
  const { data: users = [] } = useAdminUsers();
  const { data = [], isPending, error } = useQuery({
    queryKey: ["admin-topups"],
    queryFn: async () => {
      const { data, error } = await supabase.from("topups").select("*").order("created_at", { ascending: false }).limit(200);
      if (error) throw error;
      return data;
    },
  });
  async function act(id: string, approve: boolean) {
    try {
      await review({ data: { id, approve } });
      toast.success(approve ? "Approved and credited" : "Rejected");
      qc.invalidateQueries();
    } catch (e: any) {
      toast.error(e?.message);
    }
  }
  async function open(path: string) {
    try { window.open((await getUrl({ data: { path } })).url, "_blank"); } catch (e: any) { toast.error(e?.message); }
  }
  return (
    <div className="mt-4 space-y-2">
      {isPending && <RowsSkeleton />}
      {error && <p role="alert" className="text-destructive">Could not load top-ups.</p>}
      {!isPending && !error && data.length === 0 && <p className="text-sm text-muted-foreground">No top-up requests.</p>}
      {data.map((t) => (
        <div key={t.id} className="hairline-card flex flex-wrap items-center justify-between gap-3 p-4">
          <div className="min-w-0">
            <p className="num break-words text-sm">{formatKs(t.amount)} · {t.payment_method} · ••{t.transaction_last_6_digits}</p>
            <p className="break-all text-xs text-muted-foreground">{users.find((u) => u.id === t.user_id)?.email} · {new Date(t.created_at).toLocaleString()}</p>
            {t.screenshot_url && <Button variant="link" onClick={() => { if (t.screenshot_url) void open(t.screenshot_url); }} className="h-auto p-0 text-xs">View receipt</Button>}
          </div>
          {t.status === "Pending" ? (
            <div className="flex gap-2">
              <Button size="sm" onClick={() => act(t.id, true)}>Approve</Button>
              <Button size="sm" variant="outline" onClick={() => act(t.id, false)}>Reject</Button>
            </div>
          ) : <StatusBadge status={t.status} />}
        </div>
      ))}
    </div>
  );
}

function AllOrders() {
  const qc = useQueryClient();
  const setStatus = useServerFn(updateOrderStatus);
  const { data: users = [] } = useAdminUsers();
  const [busyId, setBusyId] = useState<string | null>(null);
  const { data = [], isPending, error } = useQuery({
    queryKey: ["admin-orders"],
    queryFn: async () => {
      const { data, error } = await supabase.from("orders").select("*").order("created_at", { ascending: false }).limit(300);
      if (error) throw error;
      return data;
    },
  });
  async function changeStatus(id: string, status: string) {
    const s = ORDER_STATUSES.find((v) => v === status);
    if (!s) return;
    setBusyId(id);
    try {
      await setStatus({ data: { id, status: s } });
      toast.success("Status updated");
      qc.invalidateQueries({ queryKey: ["admin-orders"] });
      qc.invalidateQueries({ queryKey: ["admin-dashboard"] });
    } catch (e: any) {
      toast.error(e?.message ?? "Update failed");
    } finally {
      setBusyId(null);
    }
  }
  async function copyLink(link: string) {
    try {
      await navigator.clipboard.writeText(link);
      toast.success("Link copied");
    } catch {
      toast.error("Could not copy");
    }
  }
  return (
    <div className="mt-4 space-y-2">
      {isPending && <RowsSkeleton />}
      {error && <p role="alert" className="text-destructive">Could not load orders.</p>}
      {!isPending && !error && data.length === 0 && <p className="text-sm text-muted-foreground">No orders yet.</p>}
      {data.map((o) => (
        <div key={o.id} className="hairline-card flex flex-wrap items-center justify-between gap-3 p-4">
          <div className="min-w-0 basis-full sm:flex-1 sm:basis-auto">
            <p className="text-sm [overflow-wrap:anywhere]">{o.service_name}</p>
            <p className="num break-all text-xs text-muted-foreground">{o.api_order_id ? `#${o.api_order_id}` : "No provider ID"} · {users.find((u) => u.id === o.user_id)?.email} · {o.quantity.toLocaleString()} · {formatKs(o.total_charge)}</p>
            {orderSubmissionMessage(o) && <p className="mt-1 text-xs text-muted-foreground">{orderSubmissionMessage(o)}</p>}
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <Button size="icon" variant="outline" aria-label="Copy order link" title="Copy link" onClick={() => copyLink(o.target_link)}><Copy className="size-4" /></Button>
            <StatusBadge status={orderDisplayStatus(o)} />
            <Select value={orderDisplayStatus(o)} disabled={busyId === o.id || ["Refunded", "Needs review"].includes(orderDisplayStatus(o))} onValueChange={(v) => changeStatus(o.id, v)}>
              <SelectTrigger aria-label="Order status" className="w-36"><SelectValue /></SelectTrigger>
              <SelectContent>
                {ORDER_STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </div>
      ))}
    </div>
  );
}
