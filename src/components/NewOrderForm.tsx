import { useMemo, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { Check, Search } from "lucide-react";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { placeOrder } from "@/lib/smm.functions";
import { formatKs, matchesPlatform, PLATFORMS, rateUnit, type Platform } from "@/lib/pricing";
import { INSUFFICIENT_BALANCE, validateOrder } from "@/lib/order-validation";
import { useServices } from "@/components/ServiceCatalog";
import { PlatformLogo, platformForService } from "@/components/PlatformLogo";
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
  const [visibleCount, setVisibleCount] = useState(24);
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
  const inCat = filtered.filter((s) => (!category || s.category === category) && `${s.api_service_id} ${s.name} ${s.category}`.toLowerCase().includes(search.toLowerCase().trim()));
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
    <form onSubmit={submit} className="space-y-5">
      <div aria-label="Social platforms" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {PLATFORMS.map((p) => (
          <button key={p} type="button" aria-pressed={platform === p} onClick={() => { setPlatform(p); setCategory(""); setServiceId(""); setVisibleCount(24); }}
            className={`flex shrink-0 items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${platform === p ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground hover:text-foreground"}`}>
            <PlatformLogo platform={p} className="size-6 rounded-full [&_svg]:size-3.5" />
            {p === "All" ? "All apps" : p}
          </button>
        ))}
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input id="service-search" aria-label="Search services by name or ID" value={search} onChange={(e) => { setSearch(e.target.value); setVisibleCount(24); }} placeholder="Search services by name or ID" className="rounded-full pl-9" />
      </div>

      <div aria-label="Categories" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <button type="button" aria-pressed={!category} onClick={() => { setCategory(""); setVisibleCount(24); }}
          className={`shrink-0 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${!category ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground hover:text-foreground"}`}>
          All <span className="num opacity-70">({filtered.length})</span>
        </button>
        {categories.map((item) => (
          <button key={item.name} type="button" aria-pressed={category === item.name} onClick={() => { setCategory(item.name); setVisibleCount(24); }}
            className={`my-text shrink-0 whitespace-nowrap rounded-full border px-3 py-1.5 text-sm font-medium leading-[1.6] transition-colors ${category === item.name ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground hover:text-foreground"}`}>
            {item.name} <span className="num opacity-70">({item.count})</span>
          </button>
        ))}
      </div>

      <fieldset className="min-w-0">
        <legend className="mb-2 text-sm font-medium">Service <span className="num font-normal text-muted-foreground">({inCat.length})</span></legend>
        {inCat.length === 0 ? (
          <p className="text-sm text-muted-foreground">No services match. Try another category or search.</p>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3">
              {inCat.slice(0, visibleCount).map((s) => {
                const selected = serviceId === s.id;
                return (
                  <div key={s.id} onClick={() => { setServiceId(s.id); setCategory(s.category); }}
                    className={`hairline-card relative flex min-w-0 cursor-pointer flex-col gap-2 p-3 transition-all ${selected ? "border-primary bg-primary/10 ring-2 ring-primary/30" : "hover:-translate-y-0.5"}`}>
                    {selected && <span className="absolute right-2 top-2 flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground"><Check className="size-3" /></span>}
                    <div className="flex items-center gap-2">
                      <PlatformLogo platform={platformForService(`${s.category} ${s.name}`)} className="size-8 rounded-lg [&_svg]:size-4" />
                      <span className="num rounded-full border border-border bg-secondary px-2 py-0.5 text-[11px]">ID: {s.api_service_id}</span>
                    </div>
                    <p className="my-text min-w-0 break-words text-sm font-medium leading-[1.7]">{s.name}</p>
                    <p className="num text-base font-semibold text-primary">{formatKs(s.selling_rate)} <span className="text-xs font-normal text-muted-foreground">{rateUnit(s)}</span></p>
                    <p className="num text-xs text-muted-foreground">Min {s.min_order.toLocaleString()} · Max {s.max_order.toLocaleString()}</p>
                    <button type="button" aria-pressed={selected} onClick={(e) => { e.stopPropagation(); setServiceId(s.id); setCategory(s.category); }}
                      className={`mt-auto w-full rounded-full py-1.5 text-sm font-medium transition-colors ${selected ? "bg-primary text-primary-foreground" : "bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground"}`}>
                      {selected ? "Selected" : "Order"}
                    </button>
                  </div>
                );
              })}
            </div>
            {visibleCount < inCat.length && (
              <button type="button" onClick={() => setVisibleCount((c) => c + 24)} className="mt-3 w-full rounded-full border border-border bg-card py-2 text-sm font-medium text-muted-foreground hover:text-foreground">
                Show more ({inCat.length - visibleCount} more)
              </button>
            )}
          </>
        )}
      </fieldset>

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
