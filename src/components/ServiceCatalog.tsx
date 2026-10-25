import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { formatKs, matchesPlatform, PLATFORMS, type Platform } from "@/lib/pricing";
import { PlatformPills } from "@/components/PlatformPills";
import { Input } from "@/components/ui/input";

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
          .order("category")
          .order("selling_rate")
          .range(from, from + 999);
        if (error) throw error;
        all.push(...(data ?? []));
        if (!data || data.length < 1000) break;
      }
      return all;
    },
  });
}

export function ServiceCatalog() {
  const { data = [], isLoading } = useServices();
  const [platform, setPlatform] = useState<Platform>("All");
  const [q, setQ] = useState("");
  const rows = useMemo(
    () =>
      data
        .filter((s) => matchesPlatform(`${s.category} ${s.name}`, platform))
        .filter((s) => !q || `${s.name} ${s.category}`.toLowerCase().includes(q.toLowerCase()))
        .slice(0, 60),
    [data, platform, q],
  );

  return (
    <div>
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <PlatformPills value={platform} onChange={setPlatform} options={PLATFORMS} />
        <Input placeholder="Search services" value={q} onChange={(e) => setQ(e.target.value)} className="md:w-64" />
      </div>
      <div className="mt-6 overflow-hidden hairline-card bg-background">
        <div className="hidden grid-cols-[80px_1fr_140px_140px] gap-4 border-b border-border px-5 py-3 eyebrow md:grid">
          <span>ID</span><span>Service</span><span>Min / Max</span><span className="text-right">Per 1,000</span>
        </div>
        {isLoading && <p className="p-6 text-sm text-muted-foreground">Loading services…</p>}
        {!isLoading && rows.length === 0 && (
          <p className="p-6 text-sm text-muted-foreground">No services listed yet. Check back soon.</p>
        )}
        {rows.map((s) => (
          <div key={s.id} className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 border-b border-border px-5 py-4 last:border-0 md:grid-cols-[80px_1fr_140px_140px] md:items-center">
            <span className="num hidden text-xs text-muted-foreground md:block">#{s.api_service_id}</span>
            <div>
              <p className="text-sm">{s.name}</p>
              <p className="text-xs text-muted-foreground">{s.category}</p>
            </div>
            <span className="num hidden text-xs text-muted-foreground md:block">{s.min_order.toLocaleString()} – {s.max_order.toLocaleString()}</span>
            <span className="num text-right text-sm">{formatKs(s.selling_rate)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
