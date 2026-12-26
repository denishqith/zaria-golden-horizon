import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Banknote,
  ChevronDown,
  FileText,
  ListChecks,
  Lock,
  MessageCircle,
  ShieldCheck,
  ShoppingBag,
  Ticket,
  UserPlus,
  Wallet,
} from "lucide-react";
import { PaymentLogo } from "@/components/PaymentLogo";
import { PAYMENT_METHODS } from "@/lib/payment-methods";

const steps = [
  {
    icon: UserPlus,
    title: "အကောင့်ဖွင့်ပါ",
    burmese: "အကောင့်ဖွင့်ပါ",
    text: "အခမဲ့ အကောင့်ဖွင့်ပြီး sign in ဝင်ပါ။ Wallet balance ကို ကိုယ့်အကောင့်ထဲမှာပဲ သိမ်းထားပါတယ်။",
  },
  {
    icon: Wallet,
    title: "ငွေဖြည့်ပါ",
    burmese: "ငွေဖြည့်ပါ",
    text: "KBZPay သို့မဟုတ် WavePay နဲ့ အနည်းဆုံး 1,000 Ks ကနေ top up လုပ်နိုင်ပါတယ်။",
  },
  {
    icon: ShoppingBag,
    title: "Order တင်ပါ",
    burmese: "Order တင်ပါ",
    text: "Service ရွေး၊ link ထည့်၊ ဈေးနှုန်း အတိအကျကို အရင်ကြည့်ပြီးမှ order တင်ပါ။",
  },
];

const faqs = [
  {
    q: "ငွေ ဘယ်လိုပေးရမလဲ? (How do I pay?)",
    a: "KBZPay သို့မဟုတ် WavePay နဲ့ top up လုပ်နိုင်ပါတယ်။ ငွေလွှဲရမယ့် နံပါတ်ကို sign in ဝင်ပြီးနောက် Add funds စာမျက်နှာမှာ ပြထားပါတယ်။",
  },
  {
    q: "အနည်းဆုံး top up ဘယ်လောက်လဲ? (Minimum top-up?)",
    a: "အနည်းဆုံး 1,000 Ks ကနေ စပြီး top up လုပ်နိုင်ပါတယ်။ Wallet ထဲက balance နဲ့ order တွေကို ပေးချေရပါတယ်။",
  },
  {
    q: "Order က ဘယ်လောက်ကြာမလဲ? (Delivery time?)",
    a: "Service တစ်ခုချင်းစီအလိုက် ကြာချိန် ကွာပါတယ်။ Catalogue ထဲမှာ service ရဲ့ average time ကို ကြည့်နိုင်ပြီး order status ကိုလည်း dashboard မှာ စစ်နိုင်ပါတယ်။",
  },
  {
    q: "Refund ရနိုင်လား? (Refunds?)",
    a: "Provider က order ကို ပယ်ချရင် wallet ထဲကို ငွေ ပြန်ဝင်ပါတယ်။ အခြေအနေ မရှင်းရင် order ကို Needs review လို့ ပြထားပြီး support ကို အရင် ဆက်သွယ်ပါ။ အသေးစိတ်ကို Refund စာမျက်နှာမှာ ကြည့်နိုင်ပါတယ်။",
  },
  {
    q: "အကူအညီ လိုရင် ဘယ်ကို ဆက်သွယ်ရမလဲ? (Support?)",
    a: "Telegram support @zariasocialboost ကို order သို့မဟုတ် transaction အချက်အလက်နဲ့အတူ ဆက်သွယ်နိုင်ပါတယ်။",
  },
];

export function WhyChoose() {
  const cards = [
    {
      icon: Wallet,
      title: "ပြည်တွင်း ငွေပေးချေမှု",
      text: "KBZPay / WavePay နဲ့ အနည်းဆုံး 1,000 Ks ကနေ top up လုပ်နိုင်ပါတယ်။",
      extra: (
        <span className="mt-3 flex gap-1.5">
          {PAYMENT_METHODS.map((m) => (
            <PaymentLogo key={m.id} method={m.id} />
          ))}
        </span>
      ),
    },
    {
      icon: Banknote,
      title: "ကျပ်ငွေ ဈေးနှုန်း ရှင်းလင်း",
      text: "ဈေးနှုန်းကို ကျပ်နဲ့ ရှင်းရှင်းပြထားပြီး order မတင်ခင် total ကို အရင်မြင်ရပါတယ်။",
      extra: null,
    },
    {
      icon: Lock,
      title: "လုံခြုံတဲ့ Wallet",
      text: "Balance မလောက်ရင် order မတင်ပါ။ Wallet ငွေကို ကိုယ့်အကောင့်ထဲမှာပဲ သိမ်းထားပါတယ်။",
      extra: null,
    },
    {
      icon: MessageCircle,
      title: "Telegram အကူအညီ",
      text: "မေးချင်တာရှိရင် @zariasocialboost ကို ဆက်သွယ်နိုင်ပါတယ်။",
      extra: (
        <a href="https://t.me/zariasocialboost" target="_blank" rel="noreferrer" className="mt-3 inline-block text-sm font-semibold text-primary underline-offset-4 hover:underline">
          @zariasocialboost
        </a>
      ),
    },
  ];
  return (
    <section aria-label="Why choose Zaria" className="py-10 md:py-14">
      <div className="mx-auto max-w-6xl px-5">
        <div className="text-center">
          <p className="eyebrow leading-[1.9]">Why Zaria</p>
          <h2 className="mt-2 text-2xl leading-[1.55] md:text-3xl">ဘာကြောင့် Zaria ကို ရွေးသင့်လဲ</h2>
        </div>
        <div className="mt-8 grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 lg:grid-cols-4">
          {cards.map((c) => (
            <article key={c.title} className="hairline-card h-full rounded-[1.75rem] p-6">
              <span className="flex size-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <c.icon aria-hidden="true" className="size-5" />
              </span>
              <h3 className="mt-4 text-lg font-semibold leading-[1.6]">{c.title}</h3>
              <p className="mt-1.5 text-sm leading-[1.85] text-muted-foreground">{c.text}</p>
              {c.extra}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export const TrustBadges = WhyChoose;

const premiumTrustCards = [
  {
    icon: ListChecks,
    tile: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    title: "ဝန်ဆောင်မှုနဲ့ ဈေးနှုန်း",
    text: "Order မတင်ခင် ဈေးနှုန်း၊ အနည်းဆုံး/အများဆုံး ပမာဏနဲ့ သတ်မှတ်ချက်တွေကို အရင် စစ်ဆေးနိုင်ပါတယ်။",
    cta: "ဝန်ဆောင်မှုများ ကြည့်မယ်",
    href: "#catalogue",
  },
  {
    icon: Ticket,
    tile: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    title: "အကူအညီ တောင်းနိုင်ပါတယ်",
    text: "Order နဲ့ ပတ်သက်ပြီး မေးချင်တာရှိရင် Support ticket ကနေ အသေးစိတ် ပို့ပြီး မေးမြန်းနိုင်ပါတယ်။",
    cta: "အကူအညီ ရယူရန်",
    to: "/support",
  },
  {
    icon: FileText,
    tile: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
    title: "ရှင်းလင်းတဲ့ စည်းမျဉ်းများ",
    text: "အသုံးပြုမှု စည်းမျဉ်း၊ refund အခြေအနေနဲ့ မေးလေ့ရှိတဲ့ မေးခွန်းတွေကို ကြိုတင် ဖတ်ရှုနိုင်ပါတယ်။",
    cta: "စည်းမျဉ်းများ ကြည့်မယ်",
    to: "/terms",
  },
] as const;

export function PremiumTrustCards() {
  return (
    <section aria-labelledby="premium-trust" className="mx-auto max-w-3xl px-5 py-12 md:py-16">
      <div className="text-center">
        <p className="inline-flex items-center gap-1.5 text-sm font-medium leading-[1.8] text-muted-foreground">
          <ShieldCheck aria-hidden="true" className="size-4 text-primary" />
          သေချာသိပြီးမှ စတင်ပါ
        </p>
        <h2 id="premium-trust" className="mt-2 text-3xl font-bold leading-[1.5] md:text-4xl">
          စိတ်ချလက်ချ အသုံးပြုနိုင်ဖို့
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-[1.85] text-muted-foreground">
          သိလိုတာတွေကို order မတင်ခင် ကြိုတင် ကြည့်ရှုနိုင်ပါတယ်။
        </p>
      </div>

      <div className="mt-8 grid gap-3.5">
        {premiumTrustCards.map((card) => {
          const inner = (
            <>
              <span
                className={`flex size-12 shrink-0 items-center justify-center rounded-2xl ${card.tile}`}
              >
                <card.icon aria-hidden="true" className="size-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-lg font-semibold leading-[1.6]">{card.title}</span>
                <span className="mt-1 block text-sm leading-[1.85] text-muted-foreground">
                  {card.text}
                </span>
                <span className="mt-2.5 inline-flex items-center gap-1.5 text-sm font-semibold leading-[1.75] text-primary">
                  {card.cta}
                  <ArrowRight
                    aria-hidden="true"
                    className="size-4 transition-transform group-hover:translate-x-0.5"
                  />
                </span>
              </span>
            </>
          );
          const className =
            "hairline-card group flex items-start gap-4 rounded-[1.75rem] p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-6";
          return "href" in card ? (
            <a key={card.title} href={card.href} className={className}>
              {inner}
            </a>
          ) : (
            <Link key={card.title} to={card.to} className={className}>
              {inner}
            </Link>
          );
        })}
      </div>

      <ol className="mt-7 flex flex-wrap items-center justify-center gap-x-8 gap-y-2 text-sm font-medium leading-[1.8] text-muted-foreground">
        <li>
          <span className="num mr-1.5 text-xs text-primary/70">01</span> အကောင့်ဝင်
        </li>
        <li>
          <span className="num mr-1.5 text-xs text-primary/70">02</span> ဝန်ဆောင်မှုရွေး
        </li>
        <li>
          <span className="num mr-1.5 text-xs text-primary/70">03</span> Order တင်
        </li>
      </ol>
    </section>
  );
}

export function HowItWorks() {
  return (
    <section aria-labelledby="how-it-works" className="mx-auto max-w-6xl px-5 py-12 md:py-16">
      <p className="eyebrow leading-[1.9]">How it works · ဘယ်လိုအလုပ်လုပ်လဲ</p>
      <h2 id="how-it-works" className="mt-3 text-3xl leading-[1.55] md:text-4xl">
        သုံးဆင့်တည်းနဲ့ စလို့ရပြီ
      </h2>
      <div data-cascade className="mt-7 grid gap-4 md:grid-cols-3">
        {steps.map((step, i) => (
          <article key={step.title} className="hairline-card h-full rounded-[1.75rem] p-6">
            <div className="flex items-center justify-between">
              <span className="flex size-11 items-center justify-center rounded-2xl border border-border text-primary">
                <step.icon aria-hidden="true" className="size-5" />
              </span>
              <span className="num text-xs text-accent">0{i + 1}</span>
            </div>
            <h3 className="mt-4 text-xl font-semibold leading-[1.6]">
              {step.title} <span className="text-lg text-muted-foreground">· {step.burmese}</span>
            </h3>
            <p className="mt-2 text-sm leading-[1.85] text-muted-foreground">{step.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export function HomeFaq() {
  return (
    <section aria-labelledby="home-faq" className="mx-auto max-w-6xl px-5 pb-14">
      <p className="eyebrow leading-[1.9]">FAQ · မေးလေ့ရှိတဲ့ မေးခွန်းများ</p>
      <h2 id="home-faq" className="mt-3 text-3xl leading-[1.55] md:text-4xl">
        သိချင်တာတွေ
      </h2>
      <div className="mt-7 grid gap-3">
        {faqs.map((item) => (
          <details key={item.q} className="hairline-card group rounded-3xl px-5 py-4">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-medium leading-[1.75] outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
              <span>{item.q}</span>
              <ChevronDown
                aria-hidden="true"
                className="size-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
              />
            </summary>
            <p className="mt-3 max-w-3xl text-sm leading-[1.85] text-muted-foreground">{item.a}</p>
          </details>
        ))}
      </div>
      <p className="mt-5 text-sm leading-[1.85] text-muted-foreground">
        နောက်ထပ် မေးချင်တာရှိရင်{" "}
        <a
          href="https://t.me/zariasocialboost"
          target="_blank"
          rel="noreferrer"
          className="font-medium text-primary underline underline-offset-4"
        >
          @zariasocialboost
        </a>{" "}
        ကို ဆက်သွယ်ပါ။
      </p>
    </section>
  );
}
