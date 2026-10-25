import { createFileRoute, redirect } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { adjustUserBalance, providerBalance, receiptUrl, reviewTopup, syncServices, toggleService } from "@/lib/smm.functions";
import { formatKs } from "@/lib/pricing";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export const Route = createFileRoute("/_authenticated/admin")({
  beforeLoad: async () => {
    const { data: u } = await supabase.auth.getUser();
    const { data } = await supabase.rpc("has_role", { _user_id: u.user!.id, _role: "admin" });
    if (!data) throw redirect({ to: "/dashboard" });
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
  const [syncing, setSyncing] = useState(false);
  const bal = useQuery({ queryKey: ["provider-balance"], queryFn: () => getBal(), retry: false });

  async function doSync() {
    setSyncing(true);
    try {
      const r = await sync();
      toast.success(`Synced ${r.count} services with +50% markup`);
      qc.invalidateQueries({ queryKey: ["services"] });
      qc.invalidateQueries({ queryKey: ["admin-services"] });
    } catch (e: any) {
      toast.error(e?.message ?? "Sync failed");
    } finally {
      setSyncing(false);
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-5 py-10">
      <p className="eyebrow">Admin</p>
      <h1 className="mt-2 text-4xl md:text-5xl">Control room</h1>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <div className="hairline-card p-5">
          <p className="eyebrow">Provider balance · SocialBoostMm</p>
          <p className="num mt-3 text-2xl">
            {bal.isLoading ? "…" : bal.error ? "Unavailable" : `${bal.data?.balance} ${bal.data?.currency}`}
          </p>
        </div>
        <div className="hairline-card flex flex-col justify-between gap-3 p-5">
          <p className="eyebrow">Catalogue</p>
          <Button onClick={doSync} disabled={syncing}>{syncing ? "Syncing…" : "Sync services from SocialBoostMm (+50% markup)"}</Button>
        </div>
      </div>

      <Tabs defaultValue="topups" className="mt-10">
        <TabsList className="w-full justify-start overflow-x-auto">
          <TabsTrigger value="topups">Top-ups</TabsTrigger>
          <TabsTrigger value="orders">Orders</TabsTrigger>
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="services">Services</TabsTrigger>
        </TabsList>
        <TabsContent value="topups"><Topups /></TabsContent>
        <TabsContent value="orders"><AllOrders /></TabsContent>
        <TabsContent value="users"><Users /></TabsContent>
        <TabsContent value="services"><Services /></TabsContent>
      </Tabs>
    </main>
  );
}

function useEmails() {
  return useQuery({
    queryKey: ["admin-users"],
    queryFn: async () => {
      const { data, error } = await supabase.from("profiles").select("*").order("created_at", { ascending: false }).limit(1000);
      if (error) throw error;
      return data;
    },
  });
}

function Topups() {
  const qc = useQueryClient();
  const review = useServerFn(reviewTopup);
  const getUrl = useServerFn(receiptUrl);
  const { data: users = [] } = useEmails();
  const { data = [] } = useQuery({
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
      {data.length === 0 && <p className="text-sm text-muted-foreground">No top-up requests.</p>}
      {data.map((t) => (
        <div key={t.id} className="hairline-card flex flex-wrap items-center justify-between gap-3 p-4">
          <div>
            <p className="num text-sm">{formatKs(t.amount)} · {t.payment_method} · ••{t.transaction_last_6_digits}</p>
            <p className="text-xs text-muted-foreground">{users.find((u) => u.id === t.user_id)?.email} · {new Date(t.created_at).toLocaleString()}</p>
            {t.screenshot_url && <button onClick={() => open(t.screenshot_url!)} className="text-xs text-primary hover:underline">View receipt</button>}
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
  const { data: users = [] } = useEmails();
  const { data = [] } = useQuery({
    queryKey: ["admin-orders"],
    queryFn: async () => {
      const { data, error } = await supabase.from("orders").select("*").order("created_at", { ascending: false }).limit(300);
      if (error) throw error;
      return data;
    },
  });
  return (
    <div className="mt-4 space-y-2">
      {data.length === 0 && <p className="text-sm text-muted-foreground">No orders yet.</p>}
      {data.map((o) => (
        <div key={o.id} className="hairline-card flex flex-wrap items-center justify-between gap-3 p-4">
          <div className="min-w-0">
            <p className="truncate text-sm">{o.service_name}</p>
            <p className="num text-xs text-muted-foreground">#{o.api_order_id} · {users.find((u) => u.id === o.user_id)?.email} · {o.quantity.toLocaleString()} · {formatKs(o.total_charge)}</p>
          </div>
          <StatusBadge status={o.status} />
        </div>
      ))}
    </div>
  );
}

function Users() {
  const qc = useQueryClient();
  const adjust = useServerFn(adjustUserBalance);
  const { data = [] } = useEmails();
  const [q, setQ] = useState("");
  const [delta, setDelta] = useState<Record<string, string>>({});
  async function apply(id: string) {
    const d = Number(delta[id]);
    if (!d) { toast.error("Enter an amount, e.g. 5000 or -2000"); return; }
    try {
      await adjust({ data: { userId: id, delta: d } });
      toast.success("Balance updated");
      setDelta((s) => ({ ...s, [id]: "" }));
      qc.invalidateQueries();
    } catch (e: any) { toast.error(e?.message); }
  }
  return (
    <div className="mt-4 space-y-2">
      <Input placeholder="Search by email or name" value={q} onChange={(e) => setQ(e.target.value)} className="max-w-sm" />
      {data.filter((u) => !q || `${u.email} ${u.full_name}`.toLowerCase().includes(q.toLowerCase())).map((u) => (
        <div key={u.id} className="hairline-card flex flex-wrap items-center justify-between gap-3 p-4">
          <div>
            <p className="text-sm">{u.full_name || "—"}</p>
            <p className="text-xs text-muted-foreground">{u.email}</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="num w-28 text-right text-sm">{formatKs(u.balance)}</span>
            <Input className="num w-28" placeholder="± Ks" value={delta[u.id] ?? ""} onChange={(e) => setDelta((s) => ({ ...s, [u.id]: e.target.value }))} />
            <Button size="sm" variant="outline" onClick={() => apply(u.id)}>Apply</Button>
          </div>
        </div>
      ))}
    </div>
  );
}

function Services() {
  const qc = useQueryClient();
  const toggle = useServerFn(toggleService);
  const [q, setQ] = useState("");
  const { data = [] } = useQuery({
    queryKey: ["admin-services"],
    queryFn: async () => {
      const all: any[] = [];
      for (let from = 0; ; from += 1000) {
        const { data, error } = await supabase.from("services").select("*").order("category").range(from, from + 999);
        if (error) throw error;
        all.push(...(data ?? []));
        if (!data || data.length < 1000) break;
      }
      return all;
    },
  });
  return (
    <div className="mt-4 space-y-2">
      <Input placeholder="Search services" value={q} onChange={(e) => setQ(e.target.value)} className="max-w-sm" />
      {data.filter((s) => !q || `${s.name} ${s.category}`.toLowerCase().includes(q.toLowerCase())).slice(0, 200).map((s) => (
        <div key={s.id} className="hairline-card flex items-center justify-between gap-3 p-4">
          <div className="min-w-0">
            <p className="truncate text-sm">{s.name}</p>
            <p className="num text-xs text-muted-foreground">#{s.api_service_id} · cost {formatKs(s.original_rate)} → sell {formatKs(s.selling_rate)}</p>
          </div>
          <Switch checked={s.is_active} onCheckedChange={async (v) => {
            try { await toggle({ data: { id: s.id, active: v } }); qc.invalidateQueries({ queryKey: ["admin-services"] }); qc.invalidateQueries({ queryKey: ["services"] }); }
            catch (e: any) { toast.error(e?.message); }
          }} />
        </div>
      ))}
    </div>
  );
}
