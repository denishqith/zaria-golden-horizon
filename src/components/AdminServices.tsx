import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { saveService, deleteService, toggleService } from "@/lib/smm.functions";
import { SERVICE_PLATFORMS } from "@/lib/admin-validation";
import { formatKs, rateUnit } from "@/lib/pricing";
import { PlatformLogo, platformForService } from "@/components/PlatformLogo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { isDeletedProviderService } from "@/lib/provider-catalog";
import { RowsSkeleton } from "@/components/LoadingSkeleton";

type Service = Database["public"]["Tables"]["services"]["Row"];
export function AdminServices() {
  const qc = useQueryClient();
  const save = useServerFn(saveService), remove = useServerFn(deleteService), toggle = useServerFn(toggleService);
  const [q, setQ] = useState(""), [page, setPage] = useState(0), [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Service | null>(null), [deleting, setDeleting] = useState<Service | null>(null);
  const [platform, setPlatform] = useState<(typeof SERVICE_PLATFORMS)[number]>("TikTok");
  const [active, setActive] = useState(true), [busy, setBusy] = useState(false);
  const query = useQuery({ queryKey: ["admin-services"], queryFn: async () => {
    const all: Service[] = [];
    for (let from = 0; ; from += 1000) {
      const { data, error } = await supabase.from("services").select("*").is("deleted_at", null).order("category").order("id").range(from, from + 999);
      if (error) throw error;
      all.push(...(data ?? []));
      if (!data || data.length < 1000) break;
    }
    return all.filter(s => !isDeletedProviderService(s));
  }});
  const filtered = (query.data ?? []).filter(s => `${s.name} ${s.category} ${s.api_service_id}`.toLowerCase().includes(q.toLowerCase()));
  function invalidate() { qc.invalidateQueries({ queryKey: ["admin-services"] }); qc.invalidateQueries({ queryKey: ["services"] }); qc.invalidateQueries({ queryKey: ["admin-dashboard"] }); }
  function edit(s: Service | null) {
    setEditing(s); const p = platformForService(`${s?.category ?? ""} ${s?.name ?? ""}`);
    setPlatform(p === "All" || p === "YouTube" ? "TikTok" : p); setActive(s?.is_active ?? true); setOpen(true);
  }
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); const f = new FormData(e.currentTarget); setBusy(true);
    try {
      const api = String(f.get("api") ?? "").trim();
      await save({ data: { id: editing?.id, name: String(f.get("name")), platform, category: String(f.get("category")),
        selling_rate: Number(f.get("rate")), min_order: Number(f.get("min")), max_order: Number(f.get("max")),
        description: String(f.get("description") ?? ""), is_active: active, ...(api ? { api_service_id: Number(api) } : {}) } });
      toast.success("Service saved"); setOpen(false); invalidate();
    } catch (e) { toast.error(e instanceof Error ? e.message : "Could not save service"); } finally { setBusy(false); }
  }
  return <div className="mt-4 min-w-0 space-y-3">
    <div className="flex flex-wrap gap-3 justify-between"><Input aria-label="Search services" placeholder="Search services" value={q} onChange={e => { setQ(e.target.value); setPage(0); }} className="max-w-sm" /><Button onClick={() => edit(null)}><Plus />Add service</Button></div>
    {query.isPending && <RowsSkeleton />}{query.error && <p role="alert" className="text-destructive">Could not load services. <Button variant="outline" onClick={() => query.refetch()}>Retry</Button></p>}
    {filtered.slice(page * 30, (page + 1) * 30).map(s => <div key={s.id} className="hairline-card flex flex-wrap items-center justify-between gap-3 p-4">
      <div className="flex min-w-0 basis-full items-start gap-3 sm:flex-1 sm:basis-auto"><div className="shrink-0"><PlatformLogo platform={platformForService(`${s.category} ${s.name}`)} /></div><div className="min-w-0"><p className="text-sm [overflow-wrap:anywhere]">{s.name}</p><span className="num inline-flex rounded-full border border-border bg-secondary px-2 py-0.5 text-xs">Service ID: {s.api_service_id}</span><p className="text-xs text-muted-foreground [overflow-wrap:anywhere]">{s.category}</p><p className="num break-words text-xs text-muted-foreground">{formatKs(s.selling_rate)} {rateUnit(s)} · {s.min_order.toLocaleString()}–{s.max_order.toLocaleString()}</p></div></div>
      <div className="flex shrink-0 items-center gap-2"><Switch aria-label={`Activate ${s.name}`} checked={s.is_active} disabled={busy} onCheckedChange={async v => { setBusy(true); try { await toggle({ data: { id: s.id, active: v } }); invalidate(); } catch (e) { toast.error(e instanceof Error ? e.message : "Update failed"); } finally { setBusy(false); } }} />
        <Button size="icon" variant="outline" aria-label={`Edit ${s.name}`} title="Edit service" onClick={() => edit(s)}><Pencil className="size-4" /></Button><Button size="icon" variant="outline" aria-label={`Delete ${s.name}`} title="Delete service" onClick={() => setDeleting(s)}><Trash2 className="size-4 text-destructive" /></Button></div>
    </div>)}
    {!query.isPending && !query.error && !filtered.length && <p className="text-sm text-muted-foreground">No services found.</p>}
    <div className="flex flex-wrap items-center justify-between gap-3 text-sm"><span>{query.isPending ? "Loading…" : query.error ? "Unavailable" : <>{filtered.length} {filtered.length === 1 ? "service" : "services"} · Page {page + 1}</>}</span><div className="flex gap-2"><Button variant="outline" size="sm" disabled={page === 0} onClick={() => setPage(p => p - 1)}>Previous</Button><Button variant="outline" size="sm" disabled={(page + 1) * 30 >= filtered.length} onClick={() => setPage(p => p + 1)}>Next</Button></div></div>
    <Dialog open={open} onOpenChange={setOpen}><DialogContent className="max-h-[90dvh] w-[calc(100%-2rem)] overflow-y-auto"><DialogHeader><DialogTitle>{editing ? "Edit service" : "Add service"}</DialogTitle><DialogDescription>Service & pricing · MMK</DialogDescription></DialogHeader>
      <form onSubmit={submit} className="space-y-4">
        <div><Label htmlFor="svc-name">Service name</Label><Input id="svc-name" name="name" required defaultValue={editing?.name} /></div>
        <div><Label>Platform</Label><Select value={platform} onValueChange={v => { const p = SERVICE_PLATFORMS.find(p => p === v); if (p) setPlatform(p); }}><SelectTrigger aria-label="Platform"><SelectValue /></SelectTrigger><SelectContent>{SERVICE_PLATFORMS.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent></Select></div>
        <div><Label htmlFor="svc-category">Category</Label><Input id="svc-category" name="category" required defaultValue={editing?.category ?? "Followers"} /></div>
        <div><Label htmlFor="svc-rate">Selling price (Ks; API rate +30%)</Label><Input id="svc-rate" name="rate" type="number" step="1" min="1" required readOnly={!!editing} defaultValue={editing?.selling_rate} /></div>
        <div className="grid grid-cols-2 gap-3"><div><Label htmlFor="svc-min">Minimum quantity</Label><Input id="svc-min" name="min" type="number" min="1" required defaultValue={editing?.min_order ?? 100} /></div><div><Label htmlFor="svc-max">Maximum quantity</Label><Input id="svc-max" name="max" type="number" min="1" required defaultValue={editing?.max_order ?? 1000000} /></div></div>
        <div><Label htmlFor="svc-api">Provider service ID (optional)</Label><Input id="svc-api" name="api" type="number" min="1" defaultValue={editing && editing.api_service_id > 0 ? editing.api_service_id : ""} /><p className="mt-1 text-xs text-muted-foreground">No provider ID: manual fulfillment.</p></div>
        <div><Label htmlFor="svc-description">Description</Label><Textarea id="svc-description" name="description" defaultValue={editing?.description ?? ""} /></div>
        <div className="flex items-center gap-3"><Switch id="svc-active" checked={active} onCheckedChange={setActive} /><Label htmlFor="svc-active">Active</Label></div><Button type="submit" className="w-full" disabled={busy}>{busy ? "Saving…" : "Save service"}</Button>
      </form></DialogContent></Dialog>
    <Dialog open={!!deleting} onOpenChange={v => { if (!v) setDeleting(null); }}><DialogContent className="w-[calc(100%-2rem)]"><DialogHeader><DialogTitle>Delete service?</DialogTitle><DialogDescription>{deleting?.name}</DialogDescription></DialogHeader><div className="flex justify-end gap-2"><Button variant="outline" onClick={() => setDeleting(null)}>Cancel</Button><Button variant="destructive" disabled={busy} onClick={async () => { if (!deleting) return; setBusy(true); try { await remove({ data: { id: deleting.id } }); setDeleting(null); invalidate(); toast.success("Service deleted"); } catch (e) { toast.error(e instanceof Error ? e.message : "Delete failed"); } finally { setBusy(false); } }}>Delete</Button></div></DialogContent></Dialog>
  </div>;
}