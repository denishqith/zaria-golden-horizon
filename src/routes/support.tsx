import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
export const Route = createFileRoute("/support")({
  head: () => ({ meta: [{ title: "Support — Zaria" }, { name: "description", content: "Zaria support ticket via Telegram." }] }),
  component: Page,
});
function Page() {
  const [orderId, setOrderId] = useState("");
  const [serviceId, setServiceId] = useState("");
  const [message, setMessage] = useState("");
  const text = `Zaria Support Ticket\nOrder ID: ${orderId || "-"}\nService ID: ${serviceId || "-"}\nပြဿနာ: ${message}`;
  return <main className="mx-auto max-w-2xl px-5 py-10">
    <p className="eyebrow leading-[1.9]">Support ticket</p>
    <h1 className="mt-2 text-4xl leading-[1.3]">အကူအညီ တောင်းရန်</h1>
    <p className="mt-3 text-sm leading-[1.9] text-muted-foreground">ဖြည့်ပြီး Telegram ကနေ ပို့ပါ။ Screenshot ရှိရင် Telegram မှာ တွဲပို့ပေးပါ။</p>
    <div className="hairline-card mt-6 grid gap-4 p-6">
      <div className="grid gap-1.5"><Label htmlFor="oid">Order ID</Label><Input id="oid" value={orderId} onChange={(e) => setOrderId(e.target.value)} placeholder="ဥပမာ #12345" /></div>
      <div className="grid gap-1.5"><Label htmlFor="sid">Service ID</Label><Input id="sid" value={serviceId} onChange={(e) => setServiceId(e.target.value)} placeholder="ဥပမာ 1665" /></div>
      <div className="grid gap-1.5"><Label htmlFor="msg">ပြဿနာ အသေးစိတ်</Label><textarea id="msg" value={message} onChange={(e) => setMessage(e.target.value)} rows={5} className="rounded-md border border-input bg-background px-3 py-2 text-sm leading-[1.8]" placeholder="ဘာဖြစ်နေလဲ ရေးပေးပါ" /></div>
      <Button asChild size="lg"><a href={`https://t.me/zariasocialboost?text=${encodeURIComponent(text)}`} target="_blank" rel="noreferrer">Telegram ကနေ ပို့မယ်</a></Button>
    </div>
  </main>;
}
