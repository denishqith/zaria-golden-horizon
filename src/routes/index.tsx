import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { ArrowRight, LayoutGrid, Wallet, ShieldCheck } from "lucide-react";
import icon from "@/assets/zaria-icon.png";
import { Button } from "@/components/ui/button";
import { ServiceCatalog } from "@/components/ServiceCatalog";
import { useSession } from "@/hooks/use-auth";
import { Skeleton } from "@/components/ui/skeleton";
import { PlatformLogo } from "@/components/PlatformLogo";
import { PLATFORMS } from "@/lib/pricing";
import { useLanguage } from "@/lib/language";
import { FirstVisitGuide, HomeFaq, HowItWorks, PremiumTrustCards, WhyChoose } from "@/components/HomeSections";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ZARIA — TikTok, Facebook, Telegram Followers, Likes & Views | Myanmar SMM Panel" },
      { name: "description", content: "ZARIA Myanmar SMM panel — TikTok likes, views, Facebook followers, Instagram and Telegram services with clear Kyat prices. Top up with KBZPay or WavePay from 1,000 Ks. မြန်မာ social media service." },
      { name: "keywords", content: "ZARIA, Myanmar SMM panel, TikTok likes Myanmar, TikTok views, Facebook followers, Telegram members, Instagram followers, KBZPay, WavePay, social media service Myanmar" },
      { name: "robots", content: "index, follow" },
      { property: "og:title", content: "ZARIA — Social Media Service Myanmar" },
      { property: "og:description", content: "TikTok, Facebook, Instagram and Telegram followers, likes and views. Clear Kyat prices, KBZPay / WavePay top-up from 1,000 Ks." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://zariaboostmm.pages.dev/" },
      { property: "og:image", content: "https://zariaboostmm.pages.dev/og-image.png" },
      { property: "og:site_name", content: "ZARIA" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "ZARIA — Social Media Service Myanmar" },
      { name: "twitter:description", content: "Myanmar SMM panel for TikTok, Facebook, Instagram and Telegram. KBZPay / WavePay from 1,000 Ks." },
      { name: "twitter:image", content: "https://zariaboostmm.pages.dev/og-image.png" },
    ],
  }),
  component: Index,
});

function Index() {
  const { user, ready } = useSession();
  const [topupOpen, setTopupOpen] = useState(false);
  const { lang, setLang, en } = useLanguage();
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

      {/* Hero — centered headline + sign-in / get-started card */}
      <section className="mx-auto max-w-3xl px-5 pb-10 pt-8 text-center md:pt-12">
        <div className="hairline-card rounded-[1.75rem] px-6 py-9 shadow-sm md:px-10 md:py-11">
          <img src={icon} alt="" className="mx-auto size-14 object-contain" />
          <div className="mt-4 flex justify-center gap-2"><button onClick={() => setLang("my")} className={lang === "my" ? "rounded-full bg-primary px-4 py-1.5 text-sm font-semibold text-white" : "rounded-full border px-4 py-1.5 text-sm font-semibold"}>မြန်မာ</button><button onClick={() => setLang("en")} className={lang === "en" ? "rounded-full bg-primary px-4 py-1.5 text-sm font-semibold text-white" : "rounded-full border px-4 py-1.5 text-sm font-semibold"}>English</button></div>
          <p className="eyebrow mt-4 leading-[1.8]">{en ? "Social Media Services for Myanmar" : "မြန်မာအတွက် Social Media Service"}</p>
          <h1 className="mt-3 text-[2rem] font-bold leading-[1.25] tracking-tight md:text-5xl">
            Your Social Media <span className="text-gradient">Growth Starts Here.</span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base leading-[1.85] text-muted-foreground">
            {en ? "Buy Likes, Views, Followers and Members for TikTok, Facebook, Instagram and Telegram. Prices are shown in Kyat. Top up with KBZPay / WavePay from 1,000 Ks." : "TikTok, Facebook, Instagram နဲ့ Telegram အတွက် Like, View, Follower, Member စတာတွေ ဝယ်နိုင်ပါတယ်။ ဈေးကို ကျပ်နဲ့ ပြထားပါတယ်။ KBZPay / WavePay နဲ့ 1,000 Ks ကနေ ငွေဖြည့်နိုင်ပါတယ်။"}
          </p>
        </div>

        <div className="hairline-card mx-auto mt-8 max-w-md rounded-[1.75rem] p-6 text-left shadow-sm">
          {!ready ? (
            <Skeleton className="h-24 w-full" />
          ) : user ? (
            <>
              <p className="text-sm font-semibold leading-[1.75]">အကောင့် ဝင်ထားပါတယ်</p>
              <p className="mt-1 text-sm leading-[1.8] text-muted-foreground">Dashboard ကနေ order နဲ့ wallet ကို စစ်နိုင်ပါတယ်။</p>
              <div className="mt-4 grid gap-2.5">
                <Button asChild size="lg" className="h-14 w-full text-base font-semibold"><Link to="/dashboard">Dashboard <ArrowRight /></Link></Button>
                <div className="grid grid-cols-2 gap-2.5">
                  <Button asChild variant="outline" className="h-12 w-full text-base font-semibold"><Link to="/new-order">Order အသစ်</Link></Button>
                  <Button asChild variant="outline" className="h-12 w-full text-base font-semibold"><Link to="/add-funds"><Wallet /> ငွေဖြည့်မယ်</Link></Button>
                </div>
              </div>
            </>
          ) : (
            <>
              <p className="text-sm font-semibold leading-[1.75]">အကောင့် ဝင်ပါ</p>
              <p className="mt-1 text-sm leading-[1.8] text-muted-foreground">အကောင့်ဝင်ပြီး ငွေဖြည့်၊ order တင်နိုင်ပါတယ်။ ငွေဖြည့်တာ 1,000 Ks ကနေ စပါတယ်။</p>
              <div className="mt-4 grid gap-2.5">
                <Button asChild size="lg" className="h-14 w-full text-base font-semibold"><Link to="/auth">အကောင့် ဝင်မယ် <ArrowRight /></Link></Button>
                <Button asChild size="lg" variant="outline" className="h-14 w-full text-base font-semibold"><Link to="/auth" search={{ mode: "signup" }}>အကောင့် ဖွင့်မယ်</Link></Button>
              </div>
              <p className="mt-3 flex items-center justify-center gap-1.5 text-xs leading-[1.75] text-muted-foreground">
                <ShieldCheck aria-hidden="true" className="size-3.5 text-primary" /> KBZPay / WavePay · Balance မလောက်ရင် order မတင်ပါ
              </p>
            </>
          )}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          <Button asChild variant="secondary" className="h-12 flex-1 rounded-full text-base sm:flex-none border border-primary/20 bg-primary/5 px-5 font-semibold text-primary hover:bg-primary/10">
            <a href="#catalogue"><LayoutGrid /> ဈေးနှုန်းများ ကြည့်မယ်</a>
          </Button>
          {!user && ready && (
            <Button type="button" variant="secondary" onClick={() => setTopupOpen(true)} className="h-12 flex-1 rounded-full text-base sm:flex-none border border-primary/20 bg-primary/5 px-5 font-semibold text-primary hover:bg-primary/10">
              <Wallet /> ငွေဖြည့်မယ်
            </Button>
          )}
        </div>

        <div aria-label="Platforms" className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
          {PLATFORMS.filter((p) => p !== "All").map((p) => (
            <span key={p} className="flex items-center gap-2 text-sm text-muted-foreground">
              <PlatformLogo platform={p} className="size-6" />{p}
            </span>
          ))}
        </div>
      <div className="mt-7 flex flex-wrap justify-center gap-2 text-sm font-medium"><span className="rounded-full border px-4 py-2">KBZPay / WavePay</span><span className="rounded-full border px-4 py-2">1,000 Ks ကနေ စတင်</span><span className="rounded-full border px-4 py-2">ဈေးကို ကျပ်နဲ့ ပြထားတယ်</span></div>
      </section>

      <FirstVisitGuide />

      <PremiumTrustCards />

      <WhyChoose />

      <HowItWorks />

      <section id="catalogue" className="mx-auto w-full max-w-6xl scroll-mt-20 overflow-hidden px-5 py-12 md:py-16">
        <div className="text-center">
          <p className="eyebrow leading-[1.9]">ဈေးနှုန်းများ</p>
          <h2 className="mt-3 text-3xl leading-[1.5] md:text-4xl">ဝန်ဆောင်မှုနှင့် ဈေးနှုန်းများ</h2>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-[1.8] text-muted-foreground">ဈေးနှုန်းများကို အခု 1,000 အတွက် ပြထားပါတယ်။ Per item လို့ ရေးထားရင် တစ်ခုချင်းဈေးပါ။</p>
        </div>
        <div className="mt-7 min-w-0"><ServiceCatalog /></div>
      </section>

      <HomeFaq />
    </main>
  );
}
