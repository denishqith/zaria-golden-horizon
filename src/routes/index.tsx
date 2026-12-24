import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { ArrowRight, LayoutGrid, Wallet } from "lucide-react";
import logo from "@/assets/zaria-logo.png";
import { Button } from "@/components/ui/button";
import { ServiceCatalog } from "@/components/ServiceCatalog";
import { useSession } from "@/hooks/use-auth";
import { Skeleton } from "@/components/ui/skeleton";
import { PlatformLogo } from "@/components/PlatformLogo";
import { PLATFORMS } from "@/lib/pricing";
import { HomeFaq, HowItWorks, TrustBadges } from "@/components/HomeSections";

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
      <section className="motion-hero mx-auto grid max-w-6xl gap-8 px-5 pb-10 pt-10 md:grid-cols-[1.1fr_1fr] md:items-center md:pb-14 md:pt-16">
        <div className="stagger">
          <p className="eyebrow leading-[1.8]">Social media services · Myanmar</p>
          <h1 className="mt-4 text-5xl leading-[1.05] md:text-7xl">
            Zaria — <span className="text-gradient">grow beyond limits.</span>
          </h1>
          <p className="mt-5 max-w-md text-base leading-relaxed text-muted-foreground">
            Premium growth, local price. TikTok, Facebook, Instagram and Telegram services with honest prices in Kyat — top up with KBZPay or WavePay.
          </p>
          <div className="hero-actions relative mt-7">
            <span aria-hidden="true" className="cta-pulse-ring" />
            {!ready ? <Skeleton className="h-12 w-64" /> : user ? (
              <div className="flex flex-wrap items-center gap-3">
                <Button asChild size="lg"><Link to="/dashboard">Dashboard <ArrowRight /></Link></Button>
                <Button asChild size="lg" variant="outline"><Link to="/new-order">New order</Link></Button>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-3">
                <Button asChild size="lg">
                  <Link to="/auth" search={{ mode: "signup" }}>Get started <ArrowRight /></Link>
                </Button>
                <Button asChild size="lg" variant="outline"><Link to="/auth">Sign in</Link></Button>
              </div>
            )}
            {ready && (
              <div className="mt-3 grid grid-cols-2 gap-3 sm:max-w-md">
                <Button asChild variant="secondary" className="h-11 w-full rounded-full border border-primary/20 bg-primary/5 px-3 font-semibold text-primary shadow-sm hover:bg-primary/10">
                  <a href="#catalogue"><LayoutGrid /> View catalogue</a>
                </Button>
                {user ? (
                  <Button asChild variant="secondary" className="h-11 w-full rounded-full border border-primary/20 bg-primary/5 px-3 font-semibold text-primary shadow-sm hover:bg-primary/10">
                    <Link to="/add-funds"><Wallet /> Top up</Link>
                  </Button>
                ) : (
                  <Button type="button" variant="secondary" onClick={() => setTopupOpen(true)} className="h-11 w-full rounded-full border border-primary/20 bg-primary/5 px-3 font-semibold text-primary shadow-sm hover:bg-primary/10">
                    <Wallet /> Top up
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>
        <div className="hero-parallax relative">
          <div aria-hidden="true" className="hero-glow absolute -inset-10" />
          <div aria-hidden="true" className="hero-sparkles">{Array.from({ length: 8 }, (_, i) => <span key={i} />)}</div>
          <div className="glass animate-float relative rounded-3xl p-4"><img src={logo} alt="Zaria — Social Media Services" width={1254} height={1254} className="aspect-square w-full rounded-2xl object-cover" /></div>
        </div>
      </section>

      <section aria-label="Platforms" className="mx-auto max-w-6xl px-5 pb-8">
        <div className="hairline-card flex flex-wrap items-center justify-center gap-x-6 gap-y-3 px-5 py-4">
          {PLATFORMS.filter((p) => p !== "All").map((p) => (
            <span key={p} className="flex items-center gap-2 text-sm text-muted-foreground">
              <PlatformLogo platform={p} className="size-7" />{p}
            </span>
          ))}
        </div>
      </section>

      <TrustBadges />

      <HowItWorks />

      <section id="catalogue" className="mx-auto w-full max-w-6xl scroll-mt-20 overflow-hidden px-5 py-12 md:py-16">
        <p className="eyebrow leading-[1.9]">The catalogue · ဈေးနှုန်းများ</p>
        <h2 className="mt-3 text-3xl md:text-4xl">Services & rates</h2>
        <p className="mt-3 max-w-lg text-sm leading-[1.8] text-muted-foreground">Prices shown per 1,000, except services marked per item. No hidden fees.</p>
        <div className="mt-7 min-w-0"><ServiceCatalog /></div>
      </section>

      <HomeFaq />
    </main>
  );
}
