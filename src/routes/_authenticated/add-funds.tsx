import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Copy } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/hooks/use-auth";
import { formatKs } from "@/lib/pricing";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PAYMENT_METHODS } from "@/lib/payment-methods";
import { PaymentLogo } from "@/components/PaymentLogo";
import { useServerFn } from "@tanstack/react-start";
import { notifyNewTopup, uploadReceipt } from "@/lib/smm.functions";
import { MIN_TOPUP, validateTopup } from "@/lib/topup-validation";

export const Route = createFileRoute("/_authenticated/add-funds")({
  head: () => ({
    meta: [
      { title: "Add funds — Zaria" },
      { name: "description", content: "Top up your Zaria wallet with KBZPay or WavePay." },
      { property: "og:title", content: "Add funds — Zaria" },
      { property: "og:description", content: "Top up your Zaria wallet with KBZPay or WavePay." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AddFunds,
});

function AddFunds() {
  const { user } = useSession();
  const qc = useQueryClient();
  const [method, setMethod] = useState<"KBZPay" | "WavePay">("KBZPay");
  const [busy, setBusy] = useState(false);
  const [amountText, setAmountText] = useState("");
  const [transactionDigits, setTransactionDigits] = useState("");
  const notifyTopup = useServerFn(notifyNewTopup);
  const uploadFn = useServerFn(uploadReceipt);
  const [receipt, setReceipt] = useState<File|null>(null);
  const [preview, setPreview] = useState<string|null>(null);
  const { data: topups = [] } = useQuery({
    queryKey: ["topups", user?.id],
    enabled: !!user,
    queryFn: async () => {
      if (!user) throw new Error("Sign in to view your top-ups");
      const { data, error } = await supabase.from("topups").select("*").eq("user_id", user.id).order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const { data: walletHistory = [] } = useQuery({queryKey:["wallet-history",user?.id],enabled:!!user,queryFn:async()=>{const [o,a]=await Promise.all([supabase.from("orders").select("id,service_name,total_charge,created_at,status").eq("user_id",user!.id).order("created_at",{ascending:false}).limit(100),supabase.from("wallet_adjustments").select("*").eq("user_id",user!.id).order("created_at",{ascending:false}).limit(100)]);const items:any[]=[];(o.data??[]).forEach(x=>items.push({id:"o"+x.id,date:x.created_at,label:`Order · ${x.service_name}`,amount:-Number(x.total_charge),status:x.status}));(a.data??[]).forEach((x:any)=>items.push({id:"a"+x.id,date:x.created_at,label:x.note||"Wallet adjustment",amount:Number(x.amount),status:"Completed"}));return items.sort((x,y)=>+new Date(y.date)-+new Date(x.date));}});
  const validation = validateTopup(amountText, transactionDigits, topups);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!user) { toast.error("Please sign in"); return; }
    const form = e.currentTarget;
    const f = new FormData(form);
    const amount = Number(f.get("amount"));
    const digits = String(f.get("digits") ?? "").trim();
    const file = receipt;
    if (!validation.canSubmit) { toast.error(validation.duplicate ? "A pending top-up with this amount and transaction ID already exists." : validation.amountError ?? validation.digitsError ?? "Enter the amount and transaction digits."); return; }
    if (!/^\d{6}$/.test(digits)) { toast.error("Enter exactly the last 6 digits"); return; }
    setBusy(true);
    try {
      let screenshot_url: string | null = null;
      if (file && file.size > 0) {
        if (file.size > 5 * 1024 * 1024) throw new Error("Receipt must be under 5 MB");
        if (!["image/jpeg","image/png","image/webp"].includes(file.type)) throw new Error("Receipt must be JPG, PNG or WebP");
        const buf = new Uint8Array(await file.arrayBuffer());
        let bin=""; buf.forEach(b=>bin+=String.fromCharCode(b));
        const { path } = await uploadFn({ data: { name: file.name, type: file.type as any, base64: btoa(bin) } });
        screenshot_url = path;
      }
      const { data: inserted, error } = await supabase.from("topups").insert({
        user_id: user.id, amount, payment_method: method, transaction_last_6_digits: digits, screenshot_url,
      }).select("id").single();
      if (error) throw error;
      if (inserted) void notifyTopup({ data: { id: inserted.id } }).catch(() => {});
      toast.success("Top-up submitted. We'll review it shortly.");
      form.reset(); setReceipt(null); setPreview(null);
      setAmountText("");
      setTransactionDigits("");
      qc.invalidateQueries({ queryKey: ["topups"] });
    } catch (err: any) {
      toast.error(err?.message ?? "Could not submit");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto w-full min-w-0 max-w-6xl overflow-x-clip px-4 py-10 sm:px-5">
      <p className="eyebrow">Wallet</p>
      <h1 className="mt-2 text-4xl md:text-5xl">Add funds</h1>
      <div className="mt-8 grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2">
        {PAYMENT_METHODS.map((m) => (
          <div key={m.id} className={`hairline-card min-w-0 p-5 text-left transition-colors ${method === m.id ? "border-primary ring-1 ring-primary" : ""}`}>
            <Button type="button" variant="outline" aria-label={m.name} aria-pressed={method === m.id} onClick={() => setMethod(m.id)} className="mb-3 h-auto w-full justify-start gap-3 whitespace-normal px-3 text-foreground">
              <PaymentLogo method={m.id} /><span className="font-serif text-3xl">{m.name}</span>
            </Button>
            <p className="eyebrow">Pay with</p>
            <div className="mt-3 flex items-center gap-2">
              <p className="num min-w-0 break-all text-sm">{m.account}</p>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={`Copy ${m.name} account number`}
                title="Copy account number"
                className="inline-flex cursor-pointer items-center justify-center rounded-md p-1 text-muted-foreground transition-colors hover:text-foreground"
                onClick={async (e) => {
                  e.stopPropagation();
                  try {
                    await navigator.clipboard.writeText(m.account);
                    toast.success(`${m.name} number copied`);
                  } catch {
                    toast.error("Could not copy");
                  }
                }}
              >
                <Copy className="size-4" />
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">Account name: {m.holder}</p>
          </div>
        ))}
      </div>
      <p className="mt-4 text-sm text-muted-foreground">Send the amount to the account above, then submit the form with the last 6 digits of your transaction ID.</p>
      <p className="mt-2 text-sm text-muted-foreground">Minimum top-up: {formatKs(MIN_TOPUP)}. Top-ups require admin review; a receipt does not automatically credit your wallet. Approval ETA: 5–30 minutes. Support @zariasocialboost, 9am–10pm.</p>

      <div className="mt-10 grid min-w-0 grid-cols-1 gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <form onSubmit={submit} className="min-w-0 space-y-4">
          <h2 className="text-2xl">Submit top-up · {method}</h2>
          <div className="space-y-1.5"><Label htmlFor="amount">Amount (Ks)</Label><Input id="amount" name="amount" type="number" min={MIN_TOPUP} step={1} value={amountText} onChange={e => setAmountText(e.target.value)} aria-invalid={!!validation.amountError} required />{validation.amountError && <p role="alert" className="text-sm text-destructive">{validation.amountError}</p>}</div>
          <div className="space-y-1.5"><Label htmlFor="digits">Last 6 digits of transaction ID</Label><Input id="digits" name="digits" inputMode="numeric" maxLength={6} value={transactionDigits} onChange={e => setTransactionDigits(e.target.value)} required className="num" />{validation.digitsError && <p role="alert" className="text-sm text-destructive">{validation.digitsError}</p>}</div>
          {validation.duplicate && <p role="alert" className="text-sm text-destructive">A pending top-up with this amount and transaction ID already exists. Please wait for review instead of submitting again.</p>}
          <div className="space-y-1.5"><Label htmlFor="receipt">Receipt screenshot (optional)</Label><Input id="receipt" name="receipt" type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>{const f=e.target.files?.[0]??null; if(f&&(!["image/jpeg","image/png","image/webp"].includes(f.type)||f.size>5*1024*1024)){toast.error("JPG/PNG/WebP, under 5 MB only"); return;} setReceipt(f); setPreview(f?URL.createObjectURL(f):null);}} />{preview && <div className="space-y-2"><img src={preview} alt="Receipt preview" className="max-h-48 rounded-xl border object-contain" /><div className="flex gap-2"><Button type="button" variant="outline" onClick={()=>document.getElementById("receipt")?.click()}>Replace</Button><Button type="button" variant="outline" onClick={()=>{setReceipt(null);setPreview(null);}}>Remove</Button></div></div>}</div>
          <Button className="w-full" disabled={busy || !validation.canSubmit}>{busy ? "Submitting…" : "Submit for review"}</Button>
        </form>
        <div className="min-w-0">
          <h2 className="break-words text-2xl leading-relaxed">Wallet history · ပိုက်ဆံအဝင်အထွက်</h2>
          <div className="mt-4 grid min-w-0 grid-cols-2 gap-3"><div className="hairline-card min-w-0 p-3 sm:p-4"><p className="text-xs text-muted-foreground">Top-up approved</p><p className="num break-words text-sm leading-snug text-success min-[420px]:text-lg">+{formatKs(topups.filter(t=>t.status==="Approved").reduce((n,t)=>n+Number(t.amount),0))}</p></div><div className="hairline-card min-w-0 p-3 sm:p-4"><p className="text-xs text-muted-foreground">Order သုံးငွေ</p><p className="num break-words text-sm leading-snug text-destructive min-[420px]:text-lg">-{formatKs(walletHistory.filter(x=>x.amount<0).reduce((n,x)=>n-x.amount,0))}</p></div></div>
          <h3 className="mt-6 text-lg">Order / adjustment</h3><div className="mt-3 min-w-0 space-y-2">{walletHistory.length===0&&<p className="text-sm text-muted-foreground">မှတ်တမ်း မရှိသေးပါ။</p>}{walletHistory.map(x=><div key={x.id} className="hairline-card flex min-w-0 items-center justify-between gap-3 p-3 sm:p-4"><div className="min-w-0 flex-1"><p className="truncate text-sm">{x.label}</p><p className="truncate text-xs text-muted-foreground">{new Date(x.date).toLocaleString()} · {x.status}</p></div><p className={`num shrink-0 text-right text-xs min-[420px]:text-sm ${x.amount<0?"text-destructive":"text-success"}`}>{x.amount<0?"-":"+"}{formatKs(Math.abs(x.amount))}</p></div>)}</div>
          <h3 className="mt-6 text-lg">Top-up history</h3>
          <div className="mt-4 space-y-2">
            {topups.length === 0 && <p className="text-sm text-muted-foreground">No top-ups yet.</p>}
            {topups.map((t) => (
              <div key={t.id} className="hairline-card flex min-w-0 items-center justify-between gap-3 p-3 sm:p-4">
                <div className="min-w-0 flex-1">
                  <p className="num text-sm">{formatKs(t.amount)}</p>
                  <p className="truncate text-xs text-muted-foreground">{t.payment_method} · ••{t.transaction_last_6_digits} · {new Date(t.created_at).toLocaleDateString()}</p>
                </div>
                <span className="shrink-0"><StatusBadge status={t.status} /></span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
