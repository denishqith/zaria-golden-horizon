import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { ArrowRight } from "lucide-react";
import icon from "@/assets/zaria-icon.png";
import { Button } from "@/components/ui/button";
import { ServiceCatalog, useServices } from "@/components/ServiceCatalog";
import { useSession } from "@/hooks/use-auth";
import { Skeleton } from "@/components/ui/skeleton";
import { useLanguage } from "@/lib/language";
import { HomeFaq, HowItWorks, PaymentsSection, PlatformGrid, ServiceTerms } from "@/components/HomeSections";
import { PlatformLogo } from "@/components/PlatformLogo";
import { PaymentLogo } from "@/components/PaymentLogo";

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
  const { en } = useLanguage();
  const { data: services = [] } = useServices();
  const categoryCount = new Set(services.map((s: any) => s.category)).size;
  const pills = en
    ? ["Prices in Ks", "KBZPay / WavePay", "From 1,000 Ks", "@zariasocialboost"]
    : ["Ks ဖြင့် ဈေးပြ", "KBZPay / WavePay", "1,000 Ks မှ စတင်", "@zariasocialboost"];
  return (
    <main className="hero-grid-bg overflow-x-clip">
      <section className="mx-auto max-w-7xl px-4 pb-12 pt-12 sm:px-6 sm:pt-12 lg:px-8 lg:pb-16 lg:pt-16">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-6 lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3.5 py-1.5 text-xs font-bold leading-[1.7] text-blue-700 dark:border-blue-500/30 dark:bg-blue-600/15 dark:text-blue-100">
              <span className="size-2 rounded-full bg-emerald-500" />
              {en ? "Myanmar Social Media Service" : "မြန်မာအတွက် Social Media Service"}
            </span>
            <h1 className="text-3xl font-extrabold leading-[1.25] tracking-tight sm:text-5xl sm:leading-[1.15]">
              Your Social Media Growth Starts Here.
            </h1>
            <p className="max-w-2xl text-base leading-[1.85] text-muted-foreground sm:text-lg">
              {en
                ? "Order Likes, Views, Followers, and Members for TikTok, Facebook, Instagram, and Telegram. Prices are shown clearly in Kyat (Ks), with KBZPay / WavePay top-ups starting from 1,000 Ks."
                : "TikTok, Facebook, Instagram နဲ့ Telegram အတွက် Like, View, Follower, Member စတာတွေ ဝယ်နိုင်ပါတယ်။ ဈေးကို ကျပ် (Ks) နဲ့ ရှင်းရှင်းလင်းလင်း ပြထားပြီး KBZPay / WavePay နဲ့ 1,000 Ks ကနေ စဖြည့်နိုင်ပါတယ်။"}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a href="#catalogue" className="inline-flex h-12 items-center gap-2 rounded-full bg-blue-600 px-6 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700 sm:text-base">
                {en ? "View rates" : "ဈေးနှုန်းများ ကြည့်မယ်"} <ArrowRight className="size-4" />
              </a>
              {!ready ? (
                <Skeleton className="h-12 w-40 rounded-full" />
              ) : user ? (
                <Link to="/new-order" className="hairline-card inline-flex h-12 items-center rounded-full px-6 text-sm font-bold transition hover:border-blue-500 sm:text-base">
                  {en ? "New order" : "Order တင်မယ်"}
                </Link>
              ) : (
                <Link to="/auth" search={{ mode: "signup" }} className="hairline-card inline-flex h-12 items-center rounded-full px-6 text-sm font-bold transition hover:border-blue-500 sm:text-base">
                  {en ? "Create account" : "အကောင့်ဖွင့်မယ်"}
                </Link>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2.5 pt-2 text-xs font-semibold">
              {pills.map((pill) => (
                <span key={pill} className="hairline-card flex items-center gap-1.5 rounded-full px-3 py-1.5 leading-[1.7]">
                  <span className="text-blue-600">✓</span> {pill}
                </span>
              ))}
            </div>
          </div>

          <div className="relative space-y-4 lg:col-span-5">
            <div className="hairline-card flex items-center justify-between gap-3 rounded-2xl p-3.5 sm:ml-6">
              <div className="flex items-center gap-3">
                <PlatformLogo platform="Telegram" className="size-11 rounded-xl [&_svg]:size-6" />
                <div>
                  <p className="text-sm font-bold leading-snug">Telegram · TikTok · FB · IG</p>
                  <p className="text-xs text-muted-foreground">Followers, Likes, Views, Members</p>
                </div>
              </div>
              <span className="whitespace-nowrap rounded-full bg-emerald-500/15 px-2.5 py-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">Live</span>
            </div>

            <div className="hairline-card space-y-5 rounded-3xl p-6 shadow-lg sm:p-7">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-xs font-bold uppercase tracking-wider text-blue-600">Welcome Back</p>
                  <h2 className="text-xl font-extrabold leading-[1.5]">{user ? (en ? "Welcome back" : "ပြန်လာတာကြိုဆိုပါတယ်") : en ? "Sign in to ZARIA" : "ZARIA အကောင့်ထဲ ဝင်ပါ"}</h2>
                </div>
                <img src={icon} alt="" className="size-10 shrink-0 object-contain" />
              </div>
              <p className="text-sm leading-[1.85] text-muted-foreground">
                {en
                  ? "Top up from 1,000 Ks via KBZPay / WavePay, pick a service, paste your link, and place your order."
                  : "KBZPay / WavePay နဲ့ 1,000 Ks ကနေ ငွေဖြည့်ပြီး Service ID ရွေး၊ link ထည့်ကာ order တင်နိုင်ပါတယ်။"}
              </p>
              {!ready ? (
                <Skeleton className="h-11 w-full" />
              ) : user ? (
                <div className="grid grid-cols-2 gap-3">
                  <Button asChild className="h-11 rounded-full bg-blue-600 font-bold text-white hover:bg-blue-700"><Link to="/dashboard">Dashboard</Link></Button>
                  <Button asChild variant="outline" className="h-11 rounded-full font-bold"><Link to="/new-order">{en ? "New order" : "Order အသစ်"}</Link></Button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <Button asChild className="h-11 rounded-full bg-blue-600 font-bold text-white hover:bg-blue-700"><Link to="/auth">{en ? "Sign in" : "အကောင့်ဝင်မယ်"}</Link></Button>
                  <Button asChild variant="outline" className="h-11 rounded-full font-bold"><Link to="/auth" search={{ mode: "signup" }}>{en ? "Sign up" : "အကောင့်ဖွင့်"}</Link></Button>
                </div>
              )}
              <div className="flex items-center justify-between gap-2 border-t border-border pt-3 text-xs text-muted-foreground">
                <span>{en ? "Top up with:" : "ငွေဖြည့်ရန်:"}</span>
                <span className="flex items-center gap-2">
                  <PaymentLogo method="KBZPay" className="size-11 rounded-xl shadow-sm ring-1 ring-black/5" />
                  <PaymentLogo method="WavePay" className="size-11 rounded-xl shadow-sm ring-1 ring-black/5" />
                </span>
              </div>
            </div>

            <div className="hairline-card flex items-center gap-3 rounded-2xl p-3.5 sm:mr-6">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-blue-600/10 text-xs font-bold text-blue-600">Ks</span>
              <p className="text-xs font-semibold leading-[1.8]">
                {en ? "Orders only submit when your wallet balance is sufficient" : "Balance မလောက်ရင် order မတင်ပါ — ဈေးကို အရင်စစ်နိုင်ပါတယ်"}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="hairline-card rounded-2xl p-5">
            <p className="num text-2xl font-extrabold text-blue-600 sm:text-3xl">{categoryCount || "—"}</p>
            <p className="mt-1 text-xs font-semibold text-muted-foreground sm:text-sm">Categories</p>
          </div>
          <div className="hairline-card rounded-2xl p-5">
            <p className="num text-2xl font-extrabold sm:text-3xl">1,000 Ks</p>
            <p className="mt-1 text-xs font-semibold leading-[1.7] text-muted-foreground sm:text-sm">{en ? "Minimum Top-Up" : "အနည်းဆုံး ငွေဖြည့်"}</p>
          </div>
          <div className="hairline-card rounded-2xl p-5">
            <p className="text-xl font-extrabold leading-tight sm:text-2xl">KBZ / Wave</p>
            <p className="mt-1 text-xs font-semibold text-muted-foreground sm:text-sm">Manual Slip Verification</p>
          </div>
          <div className="hairline-card rounded-2xl p-5">
            <p className="text-xl font-extrabold leading-tight sm:text-2xl">Telegram</p>
            <p className="mt-1 text-xs font-semibold text-muted-foreground sm:text-sm">@zariasocialboost</p>
          </div>
        </div>
      </section>

      <div aria-hidden="true" className="saas-marquee"><div className="saas-marquee-track">{[0,1].map(i=>(<span key={i}>TikTok <b>✦</b> Facebook <b>✦</b> Instagram <b>✦</b> Telegram <b>✦</b> Followers <b>✦</b> Likes <b>✦</b> Views <b>✦</b> Members <b>✦</b></span>))}</div></div>

      <PlatformGrid />
      <PaymentsSection />
      <HowItWorks />

      <section id="catalogue" className="mx-auto w-full max-w-7xl scroll-mt-24 px-4 pb-14 sm:px-6 lg:px-8">
        <div className="mb-6">
          <p className="eyebrow">ဈေးနှုန်းများ</p>
          <h2 className="mt-1.5 text-2xl font-extrabold leading-[1.5] md:text-3xl">ဝန်ဆောင်မှုနှင့် ဈေးနှုန်းများ</h2>
          <p className="mt-1 text-xs leading-[1.8] text-muted-foreground sm:text-sm">ဈေးနှုန်းများကို အခု 1,000 အတွက် ပြထားပါသည်။</p>
        </div>
        <div className="min-w-0"><ServiceCatalog /></div>
        <ServiceTerms />
      </section>

      <HomeFaq />
    </main>
  );
}
