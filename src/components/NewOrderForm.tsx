import { useMemo, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { Menu, Plus, Search } from "lucide-react";
import { siFacebook, siInstagram, siTelegram, siTiktok, siYoutube } from "simple-icons";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { placeOrder } from "@/lib/smm.functions";
import { formatKs, matchesPlatform, rateUnit, type Platform } from "@/lib/pricing";
import { INSUFFICIENT_BALANCE, validateOrder } from "@/lib/order-validation";
import { useServices } from "@/components/ServiceCatalog";
import { platformForService, PlatformLogo } from "@/components/PlatformLogo";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { resolveOrderSelection, type OrderService } from "@/lib/order-selection";
import { canonicalCategory, usefulAverageTime } from "@/lib/service-display";

type OrderFormProps = { balance: number | undefined; initialServiceId?: string | undefined; initialQuantity?: number | undefined };
type OrderIntent = { serviceId: string; link: string; quantity: number; requestId: string };
const INTENT_KEY = "zaria-order-intent";

function storedRequest(intent: Omit<OrderIntent, "requestId">): string {
  try {
    const previous = JSON.parse(sessionStorage.getItem(INTENT_KEY) ?? "null") as OrderIntent | null;
    if (previous && previous.serviceId === intent.serviceId && previous.link === intent.link && previous.quantity === intent.quantity) return previous.requestId;
  } catch { /* A new request ID is safe when storage is unavailable. */ }
  const requestId = crypto.randomUUID();
  try { sessionStorage.setItem(INTENT_KEY, JSON.stringify({ ...intent, requestId })); } catch { /* The server still prevents concurrent duplicates. */ }
  return requestId;
}

function clearStoredRequest() {
  try { sessionStorage.removeItem(INTENT_KEY); } catch { /* no-op */ }
}

export function NewOrderForm(props: OrderFormProps) {
  const { data: services = [], isLoading, isError } = useServices();
  if (isLoading) return <p role="status" className="text-sm text-muted-foreground">Loading services…</p>;
  if (isError) return <p role="alert" className="text-sm text-destructive">Could not load services. Please refresh and try again.</p>;
  const selection = resolveOrderSelection(services, props.initialServiceId, props.initialQuantity);
  return (
    <>
      {props.initialServiceId && !selection.service && <p role="alert" className="mb-4 text-sm text-destructive">This recommended service is no longer available. Please choose another service.</p>}
      <OrderForm key={`${props.initialServiceId ?? ""}:${props.initialQuantity ?? ""}`} {...props} services={services} />
    </>
  );
}


const PLATFORM_TILES: { platform: Platform; icon?: { path: string }; color?: string }[] = [
  { platform: "All" },
  { platform: "Telegram", icon: siTelegram, color: "#26a5e4" },
  { platform: "Facebook", icon: siFacebook, color: "#1877f2" },
  { platform: "TikTok", icon: siTiktok, color: "currentColor" },
  { platform: "Instagram", icon: siInstagram, color: "#e4405f" },
  { platform: "YouTube", icon: siYoutube, color: "#ff0000" },
  { platform: "Other" },
];

function OrderForm({ balance, services, initialServiceId, initialQuantity }: OrderFormProps & { services: OrderService[] }) {
  const initial = resolveOrderSelection(services, initialServiceId, initialQuantity);
  const normalized = useMemo(() => services.map((service) => ({ ...service, category: canonicalCategory(service.category) })), [services]);
  const [platform, setPlatform] = useState<Platform>("All");
  const [category, setCategory] = useState(initial.service ? canonicalCategory(initial.service.category) : "");
  const [search, setSearch] = useState("");
  const [serviceId, setServiceId] = useState(initial.service?.id ?? "");
  const [link, setLink] = useState("");
  const [qty, setQty] = useState(initial.quantity);
  const [busy, setBusy] = useState(false);
  const [insufficient, setInsufficient] = useState(false);
  const submissionGuard = useRef(false);
  const place = useServerFn(placeOrder);
  const qc = useQueryClient();
  const navigate = useNavigate();

  const filtered = useMemo(() => normalized.filter((s) => matchesPlatform(`${s.category} ${s.name}`, platform)), [normalized, platform]);
  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const service of filtered) counts.set(service.category, (counts.get(service.category) ?? 0) + 1);
    return [...counts.entries()].map(([name, count]) => ({ name, count })).sort((a, b) => a.name.localeCompare(b.name));
  }, [filtered]);
  const query = search.toLowerCase().trim();
  // Searching (especially by Service ID) looks across every platform/category,
  // so a Telegram ID is found even while a TikTok category is selected.
  const inCat = query
    ? normalized
        .filter((s) => `${s.api_service_id} ${s.name} ${s.category}`.toLowerCase().includes(query))
        .sort((a, b) => Number(String(b.api_service_id) === query) - Number(String(a.api_service_id) === query))
    : filtered.filter((s) => !category || s.category === category);
  const svc = normalized.find((s) => s.id === serviceId);
  const validation = validateOrder(svc, qty, balance);
  const { quantity, charge, quantityValid: qtyOk } = validation;
  const averageTime = usefulAverageTime(svc?.average_time);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (submissionGuard.current) return;
    if (!svc) { toast.error("Choose a service"); return; }
    if (!qtyOk) { toast.error(validation.quantityError ?? "Enter a quantity."); return; }
    if (charge < 1) { toast.error("Order total must be at least 1 Ks. Please increase the quantity."); return; }
    if (balance === undefined) { toast.error("Wallet balance is loading. Please try again shortly."); return; }
    if (validation.insufficientBalance) {
      setInsufficient(true);
      toast.error(INSUFFICIENT_BALANCE);
      return;
    }
    submissionGuard.current = true;
    setBusy(true);
    setInsufficient(false);
    try {
      const normalizedLink = link.trim();
      const requestId = storedRequest({ serviceId: svc.id, link: normalizedLink, quantity });
      const order = await place({ data: { serviceId: svc.id, link: normalizedLink, quantity, requestId } });
      qc.invalidateQueries();
      if (order.status === "Refunded") {
        clearStoredRequest();
        toast.error("Provider rejected the order. Your wallet was refunded.");
      } else if (order.status === "Needs review") {
        toast.warning("Provider response was unclear. Your order is marked Needs review; no automatic refund was made.");
      } else if (order.provider_submission_status === "Accepted") {
        clearStoredRequest();
        toast.success("Order placed");
      } else {
        toast.info("This order is already being processed. No duplicate order was created.");
      }
      navigate({ to: "/orders" });
    } catch (err: any) {
      const message = err?.message ?? "Could not place order";
      if (/insufficient balance|Balance မလောက်ပါ/i.test(message)) setInsufficient(true);
      toast.error(message);
    } finally {
      submissionGuard.current = false;
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-6">
      <div aria-label="Social platforms" className="grid grid-cols-3 gap-2.5 sm:gap-3">
        {PLATFORM_TILES.map(({ platform: p, icon, color }) => {
          const selected = platform === p;
          return (
            <button key={p} type="button" aria-label={p === "All" ? "All platforms" : p === "Other" ? "Other platforms" : p} aria-pressed={selected}
              onClick={() => { setPlatform(p); setCategory(""); setServiceId(""); }}
              className={`flex h-16 flex-col items-center justify-center gap-1 rounded-lg transition-colors ${selected ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground hover:bg-primary/15"}`}>
              {p === "All" ? <Menu className="size-6" /> : p === "Other" ? <Plus className={`size-6 ${selected ? "" : "text-primary"}`} /> : (
                <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true" fill={selected ? "currentColor" : color}><path d={icon!.path} /></svg>
              )}
              <span className="text-xs font-semibold">{p}</span>
            </button>
          );
        })}
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
        <Input id="service-search" aria-label="Search services by name or ID" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search" className="h-12 rounded-lg border-transparent bg-secondary pl-11 text-base shadow-none" />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="category-select" className="my-text text-base font-semibold leading-[1.7]">အမျိုးအစား:</Label>
        <Select value={category || "__all"} onValueChange={(v) => setCategory(v === "__all" ? "" : v)}>
          <SelectTrigger id="category-select" className="h-12 rounded-lg border-transparent bg-secondary px-3.5 shadow-none">
            <span className="flex min-w-0 flex-1 items-center gap-3">
              <PlatformLogo platform={category ? platformForService(category) : platform} className="size-7 shrink-0 rounded-full [&_svg]:size-4" />
              <span className="my-text min-w-0 flex-1 truncate text-left leading-[1.7]">{category || `All categories (${filtered.length})`}</span>
            </span>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="__all">All categories ({filtered.length})</SelectItem>
            {categories.map((item) => (
              <SelectItem key={item.name} value={item.name}><span className="my-text leading-[1.7]">{item.name} ({item.count})</span></SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="service-select" className="text-base font-semibold">Services</Label>
        <Select value={serviceId || undefined} onValueChange={(v) => { const s = normalized.find((x) => x.id === v); setServiceId(v); if (s) setCategory(s.category); }}>
          <SelectTrigger id="service-select" className="h-12 rounded-lg border-transparent bg-secondary px-3.5 shadow-none">
            {svc ? (
              <span className="flex min-w-0 items-center gap-2">
                <span className="num shrink-0 rounded-md bg-primary px-2 py-0.5 text-xs font-semibold text-primary-foreground">{svc.api_service_id}</span>
                <span className="my-text truncate text-left leading-[1.7]">- {svc.name}</span>
              </span>
            ) : <span className="text-muted-foreground">{inCat.length ? "Choose a service" : "No services match"}</span>}
          </SelectTrigger>
          <SelectContent className="max-w-[calc(100vw-2rem)]">
            {inCat.map((s) => (
              <SelectItem key={s.id} value={s.id}>
                <span className="my-text leading-[1.7]"><span className="num font-semibold text-primary">{s.api_service_id}</span> - {s.name} · {formatKs(s.selling_rate)} {rateUnit(s)}</span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {inCat.length === 0 && <p className="text-sm text-muted-foreground">No services match. Try another category or search.</p>}
      </div>

      <div className="space-y-1.5">
        <p className="my-text text-base font-semibold leading-[1.7]">Description ဖတ်ရန်</p>
        <div className="rounded-lg bg-secondary/80 p-4 text-sm">
          {svc ? (
            <>
              <p className="my-text break-words font-medium leading-[1.75]">{svc.name}</p>
              {svc.description && <p className="my-text mt-2 whitespace-pre-line leading-[1.8] text-muted-foreground">{svc.description}</p>}
              <div className="num mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground">
                <span>Min {svc.min_order.toLocaleString()}</span>
                <span>Max {svc.max_order.toLocaleString()}</span>
                <span>Rate {formatKs(svc.selling_rate)} {rateUnit(svc)}</span>
                <span>Average time: {averageTime ?? "Information unavailable"}</span>
              </div>
            </>
          ) : <p className="text-muted-foreground">Choose a service to read its description.</p>}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-1.5"><Label htmlFor="link">Target link</Label><Input id="link" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://" required maxLength={500} className="h-12 rounded-lg border-transparent bg-secondary shadow-none" /></div>
        <div className="min-w-0 space-y-1.5"><Label htmlFor="qty">Quantity</Label><Input id="qty" type="number" inputMode="numeric" min={svc?.min_order} max={svc?.max_order} step={1} aria-invalid={!!validation.quantityError} aria-describedby={validation.quantityError ? "quantity-error" : undefined} value={qty} onChange={(e) => setQty(e.target.value)} placeholder={svc ? `${svc.min_order} – ${svc.max_order}` : ""} required className="h-12 rounded-lg border-transparent bg-secondary shadow-none" />
          {validation.quantityError && <p id="quantity-error" role="alert" className="text-sm text-destructive">{validation.quantityError}</p>}
          {validation.totalError && <p role="alert" className="text-sm text-destructive">{validation.totalError}</p>}
        </div>
      </div>

      {(insufficient || validation.insufficientBalance) && (
        <div role="alert" className="hairline-card flex flex-wrap items-center justify-between gap-3 border-primary/40 p-4">
          <p className="my-text text-sm">{INSUFFICIENT_BALANCE}</p>
          <Button asChild variant="outline" size="sm"><Link to="/add-funds">Top up</Link></Button>
        </div>
      )}

      <div className="flex flex-col gap-4 border-t border-border pt-6 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="eyebrow">Total charge</p>
          <p className="num mt-1 text-3xl">{formatKs(charge)}</p>
          <p className="mt-1 text-xs text-muted-foreground">Balance: <span className="num">{balance === undefined ? "Loading…" : formatKs(balance)}</span></p>
        </div>
        <Button size="lg" disabled={busy || !validation.canSubmit}>{busy ? "Placing…" : "Place order"}</Button>
      </div>
    </form>
  );
}
