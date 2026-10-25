import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Sparkles } from "lucide-react";
import { toast } from "sonner";
import { recommendServices } from "@/lib/smm.functions";
import { formatKs, orderCharge } from "@/lib/pricing";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/_authenticated/advisor")({
  head: () => ({
    meta: [
      { title: "AI growth advisor — Zaria" },
      { name: "description", content: "Describe your promotion goal and get AI-picked services from the Zaria catalogue." },
      { property: "og:title", content: "AI growth advisor — Zaria" },
      { property: "og:description", content: "AI-powered service recommendations for your social goals." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Advisor,
});

type Result = Awaited<ReturnType<typeof recommendServices>>;

const examples = [
  "TikTok video FYP ပေါ်တက်ချင်တယ်၊ budget 20,000 Ks",
  "I'm launching a Facebook page for my café in Yangon and want real-looking followers.",
  "YouTube channel အသစ်အတွက် views နဲ့ subscribers လိုချင်တယ်",
];

function Advisor() {
  const ask = useServerFn(recommendServices);
  const [goal, setGoal] = useState("");
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState<Result | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (goal.trim().length < 5) { toast.error("Tell us a little more about your goal"); return; }
    setBusy(true);
    setRes(null);
    try {
      setRes(await ask({ data: { goal } }));
    } catch (err: any) {
      toast.error(err?.message ?? "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto max-w-3xl px-5 py-10">
      <p className="eyebrow">AI advisor</p>
      <h1 className="mt-2 text-4xl md:text-5xl">What would you like to grow?</h1>
      <p className="mt-3 text-sm text-muted-foreground">Describe your platform, goal and budget — in Burmese or English. We'll suggest the best services from our catalogue.</p>
      <form onSubmit={submit} className="mt-8 space-y-3">
        <Textarea rows={4} maxLength={1000} value={goal} onChange={(e) => setGoal(e.target.value)} placeholder={examples[0]} />
        <div className="flex flex-wrap gap-2">
          {examples.map((x) => (
            <button key={x} type="button" onClick={() => setGoal(x)} className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground hover:text-foreground">
              {x.length > 40 ? x.slice(0, 40) + "…" : x}
            </button>
          ))}
        </div>
        <Button size="lg" disabled={busy}><Sparkles /> {busy ? "Thinking…" : "Get recommendations"}</Button>
      </form>

      {res && (
        <section className="mt-10">
          {res.summary && <p className="font-serif text-2xl leading-snug">{res.summary}</p>}
          <div className="mt-6 space-y-3">
            {res.picks.map((p) => (
              <div key={p.service.id} className="hairline-card p-5">
                <p className="text-xs text-muted-foreground">{p.service.category}</p>
                <p className="mt-1">{p.service.name}</p>
                <p className="mt-2 text-sm text-muted-foreground">{p.reason}</p>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <span className="num text-sm">{p.quantity.toLocaleString()} × {formatKs(p.service.selling_rate)}/1k = {formatKs(orderCharge(p.quantity, p.service.selling_rate))}</span>
                  <Button asChild size="sm" variant="outline"><Link to="/new-order" search={{ serviceId: p.service.id, quantity: p.quantity }}>Order this</Link></Button>
                </div>
              </div>
            ))}
            {res.picks.length === 0 && <p className="text-sm text-muted-foreground">No matching services found. Try describing your goal differently.</p>}
          </div>
        </section>
      )}
    </main>
  );
}
