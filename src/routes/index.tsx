import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { ArrowRight } from "lucide-react";
import logo from "@/assets/zaria-logo.png";
import { Button } from "@/components/ui/button";
import { ServiceCatalog } from "@/components/ServiceCatalog";
import { useSession } from "@/hooks/use-auth";
import { Skeleton } from "@/components/ui/skeleton";
import { PlatformLogo } from "@/components/PlatformLogo";
import { PLATFORMS } from "@/lib/pricing";
import { PAYMENT_METHODS } from "@/lib/payment-methods";
import { PaymentLogo } from "@/components/PaymentLogo";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Zaria — Quiet, honest social growth for Myanmar" },
      { name: "description", content: "Followers, likes and views for TikTok, Facebook, Instagram and Telegram. Transparent prices in Kyat, top up with KBZPay or WavePay." },
      { property: "og:title", content: "Zaria — Quiet, honest social growth for Myanmar" },
      { property: "og:description", content: "Transparent SMM services for creators and brands in Myanmar. Pay with KBZPay or WavePay." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const { user, ready } = useSession();
  const [topupOpen, setTopupOpen] = useState(false);
  return (
    <main>
      <Dialog open={topupOpen} onOpenChange={setTopupOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>An account is needed to top up</DialogTitle><DialogDescription>Create an account or sign in before adding funds. Minimum top-up: 1,000 Ks. Payments: KBZPay / WavePay. Payment account details are available only after sign-in.</DialogDescription></DialogHeader>
          <div className="flex flex-wrap gap-3">
            <Button asChild><Link to="/auth" search={{ topup: true }}>Sign in</Link></Button>
            <Button asChild variant="outline"><Link to="/auth" search={{ mode: "signup", topup: true }}>Create account</Link></Button>
          </div>
        </DialogContent>
      </Dialog>
      <section className="motion-hero mx-auto grid max-w-6xl gap-10 px-5 pb-16 pt-12 md:grid-cols-[1.1fr_1fr] md:items-center md:pt-20">
        <div className="stagger">
          <p className="eyebrow">Social media services · Myanmar</p>
          <h1 className="mt-5 text-5xl leading-[1.05] md:text-7xl">
            Zaria — <span className="text-gradient">grow beyond limits.</span>
          </h1>
          <p className="mt-6 max-w-md text-base leading-relaxed text-muted-foreground">
            Premium growth, local price. Zaria helps creators and brands across Myanmar grow on TikTok, Facebook, Instagram and Telegram — with honest prices in Kyat and top-ups through KBZPay or WavePay.
          </p>
          <div className="hero-actions relative mt-8 flex flex-wrap gap-3">
            <span aria-hidden="true" className="cta-pulse-ring" />
            {!ready ? <Skeleton className="h-12 w-64" /> : user ? <>
              <Button asChild size="lg"><Link to="/dashboard">Dashboard <ArrowRight /></Link></Button>
              <Button asChild size="lg" variant="outline"><Link to="/new-order">New order</Link></Button>
            </> : <>
            <Button asChild size="lg">
              <Link to="/auth" search={{ mode: "signup" }}>Get started <ArrowRight /></Link>
            </Button>
            <Button asChild size="lg" variant="outline"><Link to="/auth">Sign in</Link></Button>
            </>}
            {ready && <>
              {user ? <Button asChild size="lg" variant="outline"><Link to="/add-funds">Top up</Link></Button> : <Button size="lg" variant="outline" onClick={() => setTopupOpen(true)}>Top up</Button>}
              <Button asChild size="lg" variant="outline"><a href="#catalogue">View catalogue</a></Button>
            </>}
          </div>
        </div>
        <div className="hero-parallax relative">
          <div aria-hidden="true" className="hero-glow absolute -inset-10" />
          <div aria-hidden="true" className="hero-sparkles">{Array.from({ length: 8 }, (_, i) => <span key={i} />)}</div>
          <div className="glass animate-float relative rounded-3xl p-4"><img src={logo} alt="Zaria — Social Media Services" width={1254} height={1254} className="aspect-square w-full rounded-2xl object-cover" /></div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-10">
        <div className="hairline-card flex flex-wrap items-center justify-center gap-3 px-5 py-4 sm:justify-between">
          <div className="flex flex-wrap justify-center gap-2">
            {PLATFORMS.filter((p) => p !== "All").map((p) => <PlatformLogo key={p} platform={p} className="size-9" />)}
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            {PAYMENT_METHODS.map((m) => <span key={m.id} className="num inline-flex items-center gap-2 rounded-full border border-border px-3 py-1 text-xs text-primary"><PaymentLogo method={m.id} />{m.name}</span>)}
          </div>
        </div>
      </section>

      <section aria-hidden="true" className="marquee mx-auto max-w-6xl px-5 pb-10">
        <div className="marquee-track">
          {[0, 1].flatMap((r) => PLATFORMS.filter((p) => p !== "All").map((p) => (
            <span key={`${r}-${p}`} className="flex shrink-0 items-center gap-2 whitespace-nowrap font-serif text-lg text-muted-foreground"><PlatformLogo platform={p} className="size-6" />{p}</span>
          )))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5">
        <div data-cascade className="glass grid gap-8 rounded-3xl p-8 md:grid-cols-3">
          {[
            ["01", "Top up", "Send Kyat via KBZPay or WavePay and share the last six digits."],
            ["02", "Choose", "Pick a service, paste your link, and see the exact price before you pay."],
            ["03", "Watch", "Orders start within minutes. Track every status from your dashboard."],
          ].map(([n, t, d]) => (
            <div key={n}>
              <p className="num text-xs text-accent">{n}</p>
              <h3 className="mt-2 text-2xl">{t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="catalogue" className="mx-auto w-full max-w-6xl scroll-mt-20 overflow-hidden px-5 py-16">
        <p className="eyebrow">The catalogue</p>
        <h2 className="mt-3 text-4xl md:text-5xl">Services & rates</h2>
        <p className="mt-3 max-w-lg text-sm text-muted-foreground">Prices shown per 1,000, except services marked per item. No hidden fees.</p>
        <div className="mt-8 min-w-0"><ServiceCatalog /></div>
      </section>


    </main>
  );
}
