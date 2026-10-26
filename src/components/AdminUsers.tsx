import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { adjustUserBalance } from "@/lib/smm.functions";
import { formatKs } from "@/lib/pricing";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";

export function useAdminUsers() {
  return useQuery({ queryKey: ["admin-users"], queryFn: async () => {
    const all: Database["public"]["Tables"]["profiles"]["Row"][] = [];
    for (let from = 0; ; from += 1000) {
      const { data, error } = await supabase.from("profiles").select("*").order("created_at", { ascending: false }).order("id").range(from, from + 999);
      if (error) throw error; all.push(...(data ?? [])); if (!data || data.length < 1000) break;
    } return all;
  }});
}
export function AdminUsers() {
  const qc = useQueryClient(), adjust = useServerFn(adjustUserBalance), query = useAdminUsers();
  const [q, setQ] = useState(""), [selected, setSelected] = useState<Database["public"]["Tables"]["profiles"]["Row"] | null>(null);
  const [mode, setMode] = useState<"add" | "deduct">("add"), [busy, setBusy] = useState(false);
  const history = useQuery({ queryKey: ["wallet-history", selected?.id], enabled: !!selected, queryFn: async () => {
    if (!selected) return []; const { data, error } = await supabase.from("wallet_adjustments").select("*").eq("user_id", selected.id).order("created_at", { ascending: false }).limit(30); if (error) throw error; return data;
  }});
  return <div className="mt-4 space-y-3"><Input aria-label="Search users" placeholder="Search by email or name" value={q} onChange={e => setQ(e.target.value)} className="max-w-sm" />
    {query.isPending && <p>Loading users…</p>}{query.error && <p role="alert" className="text-destructive">Could not load users.</p>}
    {(query.data ?? []).filter(u => `${u.email} ${u.full_name}`.toLowerCase().includes(q.toLowerCase())).map(u => <div key={u.id} className="hairline-card flex flex-wrap items-center justify-between gap-3 p-4"><div className="min-w-0"><p className="text-sm break-words">{u.full_name || "—"}</p><p className="text-xs text-muted-foreground break-all">{u.email}</p></div><div className="flex flex-wrap items-center gap-3"><span className="num text-sm">{formatKs(u.balance)}</span><Button variant="outline" size="sm" onClick={() => { setSelected(u); setMode("add"); }}>Manage wallet</Button></div></div>)}
    <Dialog open={!!selected} onOpenChange={v => { if (!v) setSelected(null); }}><DialogContent className="max-h-[90dvh] w-[calc(100%-2rem)] overflow-y-auto"><DialogHeader><DialogTitle>Manage wallet</DialogTitle><DialogDescription className="break-all">{selected?.email} · {formatKs(selected?.balance)}</DialogDescription></DialogHeader>
      <form className="space-y-4" onSubmit={async e => { e.preventDefault(); if (!selected) return; const f = new FormData(e.currentTarget); const amount = Number(f.get("amount")); setBusy(true); try { const result = await adjust({ data: { userId: selected.id, delta: mode === "add" ? amount : -amount, note: String(f.get("note") ?? "") } }); setSelected(s => s ? { ...s, balance: result.balance } : s); await qc.invalidateQueries(); toast.success("Balance updated"); } catch (err) { toast.error(err instanceof Error ? err.message : "Update failed"); } finally { setBusy(false); } }}>
        <div className="flex gap-2"><Button type="button" variant={mode === "add" ? "default" : "outline"} onClick={() => setMode("add")}>Add</Button><Button type="button" variant={mode === "deduct" ? "default" : "outline"} onClick={() => setMode("deduct")}>Deduct</Button></div>
        <div><Label htmlFor="wallet-amount">Amount (MMK)</Label><Input id="wallet-amount" name="amount" type="number" min="0.01" step="0.01" required /></div><div><Label htmlFor="wallet-note">Reason / note</Label><Textarea id="wallet-note" name="note" maxLength={1000} /></div><Button disabled={busy} type="submit" className="w-full">{busy ? "Updating…" : mode === "add" ? "Add to wallet" : "Deduct from wallet"}</Button>
      </form><div className="space-y-2"><h3>Adjustment history</h3>{history.isPending && <p className="text-sm">Loading…</p>}{history.error && <p className="text-destructive text-sm">Could not load history.</p>}{history.data?.map(h => <div key={h.id} className="border-t py-2 text-xs"><p className="num">{Number(h.amount) > 0 ? "+" : ""}{formatKs(h.amount)} → {formatKs(h.balance_after)}</p><p className="break-words">{h.note || "—"}</p><p className="text-muted-foreground">{new Date(h.created_at).toLocaleString()}</p></div>)}</div>
    </DialogContent></Dialog>
  </div>;
}