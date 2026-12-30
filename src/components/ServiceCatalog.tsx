import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Search, Copy, Check } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { formatKs, rateUnit, serviceCharge, matchesPlatform, PLATFORMS, type Platform } from "@/lib/pricing";
import { PlatformPills } from "@/components/PlatformPills";
import { Input } from "@/components/ui/input";
import { PlatformLogo, platformForService } from "@/components/PlatformLogo";
import { Button } from "@/components/ui/button";
import { useSession } from "@/hooks/use-auth";
import { isPurchasableService } from "@/lib/provider-catalog";
import { RowsSkeleton } from "@/components/LoadingSkeleton";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function useServices() {
  return useQuery({
    queryKey: ["services"],
    queryFn: async () => {
      const all: any[] = [];
      for (let from = 0; ; from += 1000) {
        const { data, error } = await supabase
          .from("services")
          .select("*")
          .eq("is_active", true)
           .is("deleted_at", null)
          .order("category")
          .order("selling_rate")
          .range(from, from + 999);
        if (error) throw error;
        all.push(...(data ?? []));
        if (!data || data.length < 1000) break;
      }
      const seen = new Set<string>();
      return all.filter(isPurchasableService).filter((s) => (seen.has(s.id) ? false : (seen.add(s.id), true)));
    },
  });
}

const PAGE = 6;

export function ServiceCatalog() {
  const { data = [], isLoading, error, refetch } = useServices();
  const [quick,setQuick]=useState(""); const [globalQty,setGlobalQty]=useState("1000"); const [copied,setCopied]=useState<string|null>(null); const [calcQty,setCalcQty]=useState<Record<string,string>>({});
  const { user } = useSession();
  const [platform, setPlatform] = useState<Platform>("All");
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("All");
  const [page, setPage] = useState(1);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [detailId, setDetailId] = useState<string | null>(null);

  const groups = useMemo(() => {
    const rows = data
      .filter((s) => matchesPlatform(`${s.category} ${s.name}`, platform))
      .filter((s) => category === "All" || s.category === category)
      .filter((s) => !quick || `${s.name} ${s.description??""}`.toLowerCase().includes(quick.toLowerCase()))
      .filter((s) => !q || q.toLowerCase().split(/\s+/).every(w=>`${s.api_service_id} ${s.name} ${s.category}`.toLowerCase().includes(w)));
    const map = new Map<string, any[]>();
    for (const s of rows) map.set(s.category, [...(map.get(s.category) ?? []), s]);
    return [...map.entries()];
  }, [data, platform, category, q, quick]);

  const categories = useMemo(() => [...new Set(data
    .filter((s) => matchesPlatform(`${s.category} ${s.name}`, platform))
    .map((s) => s.category))].sort(), [data, platform]);
  const pageCount = Math.max(1, Math.ceil(groups.length / PAGE));
  const visibleGroups = groups.slice((page - 1) * PAGE, page * PAGE);

  return (
    <div>
      <div className="hairline-card mb-6 space-y-4 rounded-2xl p-4">
        <div className="flex flex-col justify-between gap-3 border-b border-border pb-3 text-sm sm:flex-row sm:items-center">
          <div className="flex items-center gap-2 font-bold"><span className="rounded-md bg-blue-600/10 px-2 py-0.5 text-xs text-blue-600">Calculator</span><span className="leading-[1.75]">အရေအတွက် ရိုက်ပြီး ကျသင့်ငွေ ခန့်မှန်းကြည့်ပါ</span></div>
          <div className="flex items-center gap-3">
            <Input type="number" min={1} step={100} aria-label="Quantity" value={globalQty} onChange={(e)=>setGlobalQty(e.target.value)} className="num h-9 w-28 font-bold" />
            <span className="text-xs leading-[1.7] text-muted-foreground">ခု အတွက် ကတ်တိုင်းမှာ ဈေးတွက်ပြထားပါတယ်</span>
          </div>
        </div>
      <div className="flex min-w-0 flex-col gap-5">
        <div className="flex flex-wrap gap-2">{["Refill","NonDrop","Instant"].map(c=><Button key={c} size="sm" variant={quick===c?"default":"outline"} aria-pressed={quick===c} onClick={()=>{setQuick(quick===c?"":c);setPage(1)}}>{c==="Instant"?"Instant Start":c}</Button>)}</div>
        <PlatformPills value={platform} onChange={(p) => { setPlatform(p); setCategory("All"); setPage(1); }} options={PLATFORMS} />
        <div className="flex w-full flex-col gap-3 md:max-w-sm md:self-end">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input aria-label="Search services" placeholder="Service ID သို့မဟုတ် keyword ရှာမယ် (ဥပမာ tiktok, 102)" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} className="glass rounded-full pl-9" />
          </div>
          <Select value={category} onValueChange={(value) => { setCategory(value); setPage(1); }}>
            <SelectTrigger aria-label="Filter by category" className="glass w-full rounded-full"><SelectValue placeholder="All categories" /></SelectTrigger>
            <SelectContent className="max-w-[calc(100vw-2rem)]">
              <SelectItem value="All">All categories</SelectItem>
              {categories.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>
      </div>

      {isLoading && <div className="mt-6"><RowsSkeleton /></div>}
      {error && <div role="alert" className="glass mt-6 rounded-2xl p-6"><p className="text-destructive">Could not load services.</p><Button className="mt-3" onClick={()=>refetch()}>Retry</Button></div>}
      {!isLoading && !error && groups.length === 0 && <div className="glass mt-6 rounded-2xl p-6 text-sm text-muted-foreground"><p>No services found.</p><Button className="mt-3" variant="outline" onClick={()=>{setQ("");setQuick("");setCategory("All");setPlatform("All");setPage(1)}}>Reset filters</Button></div>}

      <div className="mt-6 grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
        {visibleGroups.map(([cat, items]) => (
          <div key={cat} className="hairline-card min-w-0 overflow-hidden rounded-3xl bg-white dark:bg-card">
            <div className="flex items-center justify-between gap-3 bg-primary/5 px-5 py-3.5">
              <PlatformLogo platform={platformForService(cat)} />
              <h3 title={cat} className="min-w-0 flex-1 my-text break-words text-sm font-semibold">{cat}</h3>
              <span className="num shrink-0 rounded-full bg-secondary px-2.5 py-0.5 text-[11px] text-primary">{items.length}</span>
            </div>
            <ul className="divide-y divide-border/50">
              {(expanded[cat] ? items : items.slice(0, 5)).map((s) => (
                <li key={s.id} className="flex items-center justify-between gap-4 px-5 py-3 transition-colors hover:bg-secondary/50">
                  <Collapsible asChild open={detailId === s.id} onOpenChange={(open) => setDetailId(open ? s.id : null)}>
                  <div className="min-w-0">
                    <CollapsibleTrigger asChild><Button variant="link" className="h-auto max-w-full justify-start whitespace-normal my-text py-1 text-left text-sm leading-[1.8] text-foreground">{s.name}</Button></CollapsibleTrigger>
                    <span className="num mt-1 inline-flex items-center gap-1 rounded-full border border-border bg-secondary px-2 py-0.5 text-[11px]">Service ID: {s.api_service_id}<button type="button" aria-label={`Copy Service ID ${s.api_service_id}`} onClick={async()=>{await navigator.clipboard.writeText(String(s.api_service_id));setCopied(s.id);setTimeout(()=>setCopied(null),1500)}}>{copied===s.id?<Check className="size-3"/>:<Copy className="size-3"/>}</button>{copied===s.id&&"Copied"}</span><p className="num text-[11px] text-muted-foreground">{s.min_order.toLocaleString()}–{s.max_order.toLocaleString()}</p>
                    {s.average_time && <p className="mt-1 text-xs text-muted-foreground">Average time: {s.average_time}</p>}
                    <CollapsibleContent className="mt-2 space-y-3">
                      <p className="whitespace-pre-line text-xs leading-[1.85] text-muted-foreground [overflow-wrap:anywhere]">{s.description || "No description provided."}</p>
                      <label className="block text-xs">Quantity <Input type="number" min={s.min_order} value={calcQty[s.id]??s.min_order} onChange={e=>setCalcQty(v=>({...v,[s.id]:e.target.value}))} className="mt-1"/></label><p className="num text-sm font-semibold">ခန့်မှန်း: {formatKs(serviceCharge(Number(calcQty[s.id]??s.min_order)||0,s))}</p><Button asChild size="sm">{user
                        ? <Link to="/new-order" search={{ serviceId: s.id, quantity: s.min_order }}>Order this</Link>
                        : <Link to="/auth" search={{ redirect: "new-order", serviceId: s.id, quantity: s.min_order }}>Sign in to order</Link>}
                      </Button>
                    </CollapsibleContent>
                  </div>
                  </Collapsible>
                  <span className="num shrink-0 text-right text-base font-extrabold text-blue-600">{formatKs(s.selling_rate)}<span className="block text-[11px] font-semibold text-muted-foreground">{rateUnit(s)}</span><span className="block text-[11px] font-semibold text-muted-foreground">≈ {formatKs(serviceCharge(Number(globalQty)||0,s))} ({(Number(globalQty)||0).toLocaleString()})</span></span>
                </li>
              ))}
              {items.length > 5 && <li className="px-5 py-2.5"><Button variant="link" className="h-auto p-0 text-xs" onClick={() => setExpanded(v => ({ ...v, [cat]: !v[cat] }))}>{expanded[cat] ? "Show fewer" : `+${items.length - 5} more`}</Button></li>}
            </ul>
          </div>
        ))}
      </div>
      {!isLoading && !error && groups.length > 0 && (
        <nav aria-label="Catalogue pages" className="glass mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3 text-sm">
          <span className="num text-muted-foreground">Page {page} of {pageCount} · {groups.length} {groups.length === 1 ? "category" : "categories"}</span>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>Previous</Button>
            <Button variant="outline" size="sm" disabled={page >= pageCount} onClick={() => setPage((p) => Math.min(pageCount, p + 1))}>Next</Button>
          </div>
        </nav>
      )}
    </div>
  );
}
