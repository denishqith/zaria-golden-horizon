import { useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { placeOrder } from "@/lib/smm.functions";
import { formatKs, matchesPlatform, orderCharge, PLATFORMS, type Platform } from "@/lib/pricing";
import { useServices } from "@/components/ServiceCatalog";
import { PlatformPills } from "@/components/PlatformPills";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { resolveOrderSelection, type OrderService } from "@/lib/order-selection";

type OrderFormProps = { balance: number; initialServiceId?: string | undefined; initialQuantity?: number | undefined };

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
  const [platform, setPlatform] = useState<Platform>("All");
  const [category, setCategory] = useState(initial.service?.category ?? "");
  const [serviceId, setServiceId] = useState(initial.service?.id ?? "");
  const [link, setLink] = useState("");
  const [qty, setQty] = useState(initial.quantity);
  const [busy, setBusy] = useState(false);
  const place = useServerFn(placeOrder);
  const qc = useQueryClient();
  const navigate = useNavigate();

  const filtered = useMemo(() => services.filter((s) => matchesPlatform(`${s.category} ${s.name}`, platform)), [services, platform]);
  const categories = useMemo(() => [...new Set(filtered.map((s) => s.category))], [filtered]);
  const inCat = filtered.filter((s) => s.category === category);
  const svc = services.find((s) => s.id === serviceId);
  const quantity = Number(qty) || 0;
  const charge = svc ? orderCharge(quantity, svc.selling_rate) : 0;
  const qtyOk = svc && quantity >= svc.min_order && quantity <= svc.max_order;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!svc) { toast.error("Choose a service"); return; }
    if (!qtyOk) { toast.error(`Quantity must be between ${svc.min_order} and ${svc.max_order}`); return; }
    if (charge > balance) { toast.error("Insufficient balance. Please add funds."); return; }
    setBusy(true);
    try {
      await place({ data: { serviceId: svc.id, link: link.trim(), quantity } });
      toast.success("Order placed");
      qc.invalidateQueries();
      navigate({ to: "/orders" });
    } catch (err: any) {
      toast.error(err?.message ?? "Could not place order");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      <PlatformPills value={platform} onChange={(p) => { setPlatform(p); setCategory(""); setServiceId(""); }} options={PLATFORMS} />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-1.5">
          <Label>Category</Label>
          <Select value={category} onValueChange={(v) => { setCategory(v); setServiceId(""); }}>
            <SelectTrigger className="w-full [&>span]:truncate"><SelectValue placeholder="Choose a category" /></SelectTrigger>
            <SelectContent className="max-w-[calc(100vw-2rem)]">{categories.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="min-w-0 space-y-1.5">
          <Label>Service</Label>
          <Select value={serviceId} onValueChange={setServiceId} disabled={!category}>
            <SelectTrigger className="w-full [&>span]:truncate"><SelectValue placeholder="Choose a service" /></SelectTrigger>
            <SelectContent className="max-w-[calc(100vw-2rem)]">
              {inCat.map((s) => (
                <SelectItem key={s.id} value={s.id}>{s.name} — {formatKs(s.selling_rate)}/1k</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {svc && (
        <div className="hairline-card p-5 text-sm">
          <p className="eyebrow">Service details</p>
          <p className="mt-2">{svc.name}</p>
          {svc.description && <p className="mt-2 whitespace-pre-line text-muted-foreground">{svc.description}</p>}
          <div className="num mt-4 flex flex-wrap gap-x-6 gap-y-1 text-xs text-muted-foreground">
            <span>Min {svc.min_order.toLocaleString()}</span>
            <span>Max {svc.max_order.toLocaleString()}</span>
            <span>Rate {formatKs(svc.selling_rate)} / 1,000</span>
            <span>Average time: {svc.average_time || "Not provided"}</span>
          </div>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0 space-y-1.5">
          <Label htmlFor="link">Target link</Label>
          <Input id="link" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://" required maxLength={500} />
        </div>
        <div className="min-w-0 space-y-1.5">
          <Label htmlFor="qty">Quantity</Label>
          <Input id="qty" type="number" inputMode="numeric" value={qty} onChange={(e) => setQty(e.target.value)} placeholder={svc ? `${svc.min_order} – ${svc.max_order}` : ""} required />
        </div>
      </div>

      <div className="flex flex-col gap-4 border-t border-border pt-6 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="eyebrow">Total charge</p>
          <p className="num mt-1 text-3xl">{formatKs(charge)}</p>
          <p className="mt-1 text-xs text-muted-foreground">Balance: <span className="num">{formatKs(balance)}</span></p>
        </div>
        <Button size="lg" disabled={busy || !svc}>{busy ? "Placing…" : "Place order"}</Button>
      </div>
    </form>
  );
}
