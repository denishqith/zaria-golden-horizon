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
import { notifyNewTopup } from "@/lib/smm.functions";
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

  const validation = validateTopup(amountText, transactionDigits, topups);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!user) { toast.error("Please sign in"); return; }
    const form = e.currentTarget;
    const f = new FormData(form);
    const amount = Number(f.get("amount"));
    const digits = String(f.get("digits") ?? "").trim();
    const file = f.get("receipt") as File | null;
    if (!validation.canSubmit) { toast.error(validation.duplicate ? "A pending top-up with this amount and transaction ID already exists." : validation.amountError ?? validation.digitsError ?? "Enter the amount and transaction digits."); return; }
    if (!/^\d{6}$/.test(digits)) { toast.error("Enter exactly the last 6 digits"); return; }
    setBusy(true);
    try {
      let screenshot_url: string | null = null;
      if (file && file.size > 0) {
        if (file.size > 5 * 1024 * 1024) throw new Error("Receipt must be under 5 MB");
        const path = `${user.id}/${crypto.randomUUID()}-${file.name.replace(/[^\w.-]/g, "")}`;
        const { error } = await supabase.storage.from("receipts").upload(path, file);
        if (error) throw error;
        screenshot_url = path;
      }
      const { data: inserted, error } = await supabase.from("topups").insert({
        user_id: user.id, amount, payment_method: method, transaction_last_6_digits: digits, screenshot_url,
      }).select("id").single();
      if (error) throw error;
      if (inserted) void notifyTopup({ data: { id: inserted.id } }).catch(() => {});
      toast.success("Top-up submitted. We'll review it shortly.");
      form.reset();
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
    <main className="mx-auto max-w-6xl px-5 py-10">
      <p className="eyebrow">Wallet</p>
      <h1 className="mt-2 text-4xl md:text-5xl">Add funds</h1>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {PAYMENT_METHODS.map((m) => (
          <div key={m.id} className={`hairline-card p-5 text-left transition-colors ${method === m.id ? "border-primary ring-1 ring-primary" : ""}`}>
            <Button type="button" variant="outline" aria-label={m.name} aria-pressed={method === m.id} onClick={() => setMethod(m.id)} className="mb-3 h-auto w-full justify-start gap-3 whitespace-normal px-3 text-foreground">
              <PaymentLogo method={m.id} /><span className="font-serif text-3xl">{m.name}</span>
            </Button>
            <p className="eyebrow">Pay with</p>
            <div className="mt-3 flex items-center gap-2">
              <p className="num text-sm">{m.account}</p>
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
      <p className="mt-2 text-sm text-muted-foreground">Minimum top-up: {formatKs(MIN_TOPUP)}. Top-ups require admin review; a receipt does not automatically credit your wallet.</p>

      <div className="mt-10 grid gap-10 md:grid-cols-[1fr_1.2fr]">
        <form onSubmit={submit} className="space-y-4">
          <h2 className="text-2xl">Submit top-up · {method}</h2>
          <div className="space-y-1.5"><Label htmlFor="amount">Amount (Ks)</Label><Input id="amount" name="amount" type="number" min={MIN_TOPUP} step={1} value={amountText} onChange={e => setAmountText(e.target.value)} aria-invalid={!!validation.amountError} required />{validation.amountError && <p role="alert" className="text-sm text-destructive">{validation.amountError}</p>}</div>
          <div className="space-y-1.5"><Label htmlFor="digits">Last 6 digits of transaction ID</Label><Input id="digits" name="digits" inputMode="numeric" maxLength={6} value={transactionDigits} onChange={e => setTransactionDigits(e.target.value)} required className="num" />{validation.digitsError && <p role="alert" className="text-sm text-destructive">{validation.digitsError}</p>}</div>
          {validation.duplicate && <p role="alert" className="text-sm text-destructive">A pending top-up with this amount and transaction ID already exists. Please wait for review instead of submitting again.</p>}
          <div className="space-y-1.5"><Label htmlFor="receipt">Receipt screenshot (optional)</Label><Input id="receipt" name="receipt" type="file" accept="image/*" /></div>
          <Button className="w-full" disabled={busy || !validation.canSubmit}>{busy ? "Submitting…" : "Submit for review"}</Button>
        </form>
        <div>
          <h2 className="text-2xl">History</h2>
          <div className="mt-4 space-y-2">
            {topups.length === 0 && <p className="text-sm text-muted-foreground">No top-ups yet.</p>}
            {topups.map((t) => (
              <div key={t.id} className="hairline-card flex items-center justify-between gap-3 p-4">
                <div>
                  <p className="num text-sm">{formatKs(t.amount)}</p>
                  <p className="text-xs text-muted-foreground">{t.payment_method} · ••{t.transaction_last_6_digits} · {new Date(t.created_at).toLocaleDateString()}</p>
                </div>
                <StatusBadge status={t.status} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
