import { useMemo, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { Check, ChevronDown } from "lucide-react";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { placeOrder } from "@/lib/smm.functions";
import { formatKs, matchesPlatform, PLATFORMS, rateUnit, type Platform } from "@/lib/pricing";
import { INSUFFICIENT_BALANCE, validateOrder } from "@/lib/order-validation";
import { useServices } from "@/components/ServiceCatalog";
import { PlatformPills } from "@/components/PlatformPills";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { resolveOrderSelection, type OrderService } from "@/lib/order-selection";
import { canonicalCategory, usefulAverageTime } from "@/lib/service-display";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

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
  const [categoriesOpen, setCategoriesOpen] = useState(false);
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
  const inCat = filtered.filter((s) => (search.trim() || s.category === category) && `${s.api_service_id} ${s.name} ${s.category}`.toLowerCase().includes(search.toLowerCase().trim()));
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
    <form onSubmit={submit} className="space-y-6">
      <PlatformPills value={platform} onChange={(p) => { setPlatform(p); setCategory(""); setServiceId(""); setCategoriesOpen(false); }} options={PLATFORMS} />
      <fieldset className="min-w-0">
        <legend className="mb-2 text-sm font-medium">Category</legend>
        <Popover open={categoriesOpen} onOpenChange={setCategoriesOpen}>
          <PopoverTrigger asChild>
            <Button type="button" variant="outline" aria-label="Choose category" disabled={categories.length === 0} className="glass h-auto min-h-14 w-full justify-between gap-3 whitespace-normal rounded-lg px-4 py-3 text-left">
              <span className="min-w-0 break-words">{category || "Choose a category"}</span>
              <ChevronDown className="shrink-0" />
            </Button>
          </PopoverTrigger>
          <PopoverContent align="start" aria-label="Categories" className="glass w-[var(--radix-popover-trigger-width)] max-w-[calc(100vw-2rem)] rounded-lg p-3">
          <div className="grid max-h-[min(24rem,55vh)] grid-cols-2 gap-3 overflow-y-auto p-1 md:grid-cols-3 xl:grid-cols-4">
            {categories.map((item) => {
              const selected = category === item.name;
              return (
                <Button
                  key={item.name}
                  type="button"
                  variant="outline"
                  aria-pressed={selected}
                  onClick={() => { setCategory(item.name); setServiceId(""); setCategoriesOpen(false); }}
                  className={`hairline-card relative block h-auto min-h-24 min-w-0 whitespace-normal rounded-lg p-3 text-left transition-all ${selected ? "border-primary ring-2 ring-primary/25" : "hover:-translate-y-0.5"}`}
                >
                  {selected && <span className="absolute right-3 top-3 flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground"><Check className="size-3" /></span>}
                  <span className="my-text block [overflow-wrap:anywhere] pr-5 text-sm font-medium">{item.name}</span>
                  <span className="num mt-2 block text-xs text-muted-foreground">{item.count} {item.count === 1 ? "service" : "services"}</span>
                </Button>
              );
            })}
          </div>
          </PopoverContent>
        </Popover>
        {categories.length === 0 && <p className="mt-2 text-sm text-muted-foreground">No categories available for this platform.</p>}
      </fieldset>

      <div className="min-w-0 space-y-1.5">
        <Label htmlFor="service-search">Search services by name or ID</Label>
        <Input id="service-search" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search services by name or ID" />
        <Label>Service</Label>
        <Select value={serviceId} onValueChange={id => { setServiceId(id); const selected = normalized.find(s => s.id === id); if (selected) setCategory(selected.category); }} disabled={!category && !search.trim()}>
          <SelectTrigger aria-label="Choose service" className="w-full [&>span]:truncate"><SelectValue placeholder={category ? "Choose a service" : "Choose a category first"} /></SelectTrigger>
          <SelectContent className="max-w-[calc(100vw-2rem)]">
            {inCat.map((s) => <SelectItem key={s.id} value={s.id}><span className="num mr-2 inline-flex rounded-full border border-border bg-secondary px-2 py-0.5 text-xs">Service ID: {s.api_service_id}</span>{s.name} — {formatKs(s.selling_rate)} {rateUnit(s)}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {svc && (
        <div className="hairline-card p-5 text-sm">
          <p className="eyebrow">Service details</p>
          <span className="num mt-2 inline-flex rounded-full border border-border bg-secondary px-2 py-0.5 text-xs">Service ID: {svc.api_service_id}</span>
          <p className="my-text mt-2 break-words">{svc.name}</p>
          {svc.description && <p className="mt-2 whitespace-pre-line text-muted-foreground">{svc.description}</p>}
          <div className="num mt-4 flex flex-wrap gap-x-6 gap-y-1 text-xs text-muted-foreground">
            <span>Min {svc.min_order.toLocaleString()}</span>
            <span>Max {svc.max_order.toLocaleString()}</span>
            <span>Rate {formatKs(svc.selling_rate)} {rateUnit(svc)}</span>
            <span>Average time: {averageTime ?? "Information unavailable"}</span>
          </div>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-1.5"><Label htmlFor="link">Target link</Label><Input id="link" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://" required maxLength={500} /></div>
        <div className="min-w-0 space-y-1.5"><Label htmlFor="qty">Quantity</Label><Input id="qty" type="number" inputMode="numeric" min={svc?.min_order} max={svc?.max_order} step={1} aria-invalid={!!validation.quantityError} aria-describedby={validation.quantityError ? "quantity-error" : undefined} value={qty} onChange={(e) => setQty(e.target.value)} placeholder={svc ? `${svc.min_order} – ${svc.max_order}` : ""} required />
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
