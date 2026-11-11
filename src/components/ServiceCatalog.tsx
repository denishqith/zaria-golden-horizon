import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { formatKs, matchesPlatform, PLATFORMS, type Platform } from "@/lib/pricing";
import { PlatformPills } from "@/components/PlatformPills";
import { Input } from "@/components/ui/input";
import { PlatformLogo, platformForService } from "@/components/PlatformLogo";
import { Button } from "@/components/ui/button";
import { useSession } from "@/hooks/use-auth";
import { isPurchasableService } from "@/lib/provider-catalog";
import { RowsSkeleton } from "@/components/LoadingSkeleton";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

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
      return all.filter(isPurchasableService);
    },
  });
}

const PAGE = 6;

export function ServiceCatalog() {
  const { data = [], isLoading, error } = useServices();
  const { user } = useSession();
  const [platform, setPlatform] = useState<Platform>("All");
  const [q, setQ] = useState("");
  const [shown, setShown] = useState(PAGE);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [detailId, setDetailId] = useState<string | null>(null);

  const groups = useMemo(() => {
    const rows = data
      .filter((s) => matchesPlatform(`${s.category} ${s.name}`, platform))
      .filter((s) => !q || `${s.name} ${s.category}`.toLowerCase().includes(q.toLowerCase()));
    const map = new Map<string, any[]>();
    for (const s of rows) map.set(s.category, [...(map.get(s.category) ?? []), s]);
    return [...map.entries()];
  }, [data, platform, q]);

  return (
    <div>
      <div className="flex min-w-0 flex-col gap-5">
        <PlatformPills value={platform} onChange={(p) => { setPlatform(p); setShown(PAGE); }} options={PLATFORMS} />
        <div className="relative w-full md:max-w-sm md:self-end">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Search services" value={q} onChange={(e) => { setQ(e.target.value); setShown(PAGE); }} className="glass rounded-full pl-9" />
        </div>
      </div>

      {isLoading && <div className="mt-6"><RowsSkeleton /></div>}
      {error && <p role="alert" className="mt-6 text-destructive">Could not load services.</p>}
      {!isLoading && !error && groups.length === 0 && <p className="glass mt-6 rounded-2xl p-6 text-sm text-muted-foreground">No services found.</p>}

      <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
        {groups.slice(0, shown).map(([cat, items]) => (
          <div key={cat} className="service-tilt hairline-card min-w-0 overflow-hidden rounded-lg">
            <div className="flex items-center justify-between gap-3 border-b border-border/60 px-5 py-4">
              <PlatformLogo platform={platformForService(cat)} />
              <h3 title={cat} className="min-w-0 flex-1 my-text break-words text-sm font-semibold">{cat}</h3>
              <span className="num shrink-0 rounded-full bg-secondary px-2.5 py-0.5 text-[11px] text-primary">{items.length}</span>
            </div>
            <ul className="divide-y divide-border/50">
              {(expanded[cat] ? items : items.slice(0, 5)).map((s) => (
                <li key={s.id} className="flex items-center justify-between gap-4 px-5 py-3 transition-colors hover:bg-secondary/50">
                  <Collapsible asChild open={detailId === s.id} onOpenChange={(open) => setDetailId(open ? s.id : null)}>
                  <div className="min-w-0">
                    <CollapsibleTrigger asChild><Button variant="link" className="h-auto max-w-full justify-start whitespace-normal my-text p-0 text-left text-sm text-foreground">{s.name}</Button></CollapsibleTrigger>
                    <p className="num text-[11px] text-muted-foreground">#{s.api_service_id} · {s.min_order.toLocaleString()}–{s.max_order.toLocaleString()}</p>
                    {s.average_time && <p className="mt-1 text-xs text-muted-foreground">Average time: {s.average_time}</p>}
                    <CollapsibleContent className="mt-2 space-y-3">
                      <p className="whitespace-pre-line text-xs text-muted-foreground [overflow-wrap:anywhere]">{s.description || "No description provided."}</p>
                      <Button asChild size="sm">{user
                        ? <Link to="/new-order" search={{ serviceId: s.id, quantity: s.min_order }}>Order this</Link>
                        : <Link to="/auth" search={{ redirect: "new-order", serviceId: s.id, quantity: s.min_order }}>Sign in to order</Link>}
                      </Button>
                    </CollapsibleContent>
                  </div>
                  </Collapsible>
                  <span className="num shrink-0 text-sm font-medium text-primary">{formatKs(s.selling_rate)}</span>
                </li>
              ))}
              {items.length > 5 && <li className="px-5 py-2.5"><Button variant="link" className="h-auto p-0 text-xs" onClick={() => setExpanded(v => ({ ...v, [cat]: !v[cat] }))}>{expanded[cat] ? "Show fewer" : `+${items.length - 5} more`}</Button></li>}
            </ul>
          </div>
        ))}
      </div>
      {groups.length > shown && (
        <div className="mt-6 text-center">
          <Button variant="outline" onClick={() => setShown((n) => n + PAGE)}>
            Show more categories
          </Button>
        </div>
      )}
    </div>
  );
}
