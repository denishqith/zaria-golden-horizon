import { Banknote, ChevronDown, Lock, MessageCircle, ShoppingBag, UserPlus, Wallet } from "lucide-react";
import { PaymentLogo } from "@/components/PaymentLogo";
import { PAYMENT_METHODS } from "@/lib/payment-methods";

const steps = [
  {
    icon: UserPlus,
    title: "Create account",
    burmese: "အကောင့်ဖွင့်ပါ",
    text: "အခမဲ့ အကောင့်ဖွင့်ပြီး sign in ဝင်ပါ။ Wallet balance ကို ကိုယ့်အကောင့်ထဲမှာပဲ သိမ်းထားပါတယ်။",
  },
  {
    icon: Wallet,
    title: "Top up",
    burmese: "ငွေဖြည့်ပါ",
    text: "KBZPay သို့မဟုတ် WavePay နဲ့ အနည်းဆုံး 1,000 Ks ကနေ top up လုပ်နိုင်ပါတယ်။",
  },
  {
    icon: ShoppingBag,
    title: "Order",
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
      title: "Local payments",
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
      title: "Honest Kyat prices",
      text: "ဈေးနှုန်းကို ကျပ်နဲ့ ရှင်းရှင်းပြထားပြီး order မတင်ခင် total ကို အရင်မြင်ရပါတယ်။",
      extra: null,
    },
    {
      icon: Lock,
      title: "Secure wallet",
      text: "Balance မလောက်ရင် order မတင်ပါ။ Wallet ငွေကို ကိုယ့်အကောင့်ထဲမှာပဲ သိမ်းထားပါတယ်။",
      extra: null,
    },
    {
      icon: MessageCircle,
      title: "Telegram support",
      text: "မေးချင်တာရှိရင် @zariasocialboost ကို ဆက်သွယ်နိုင်ပါတယ်။",
      extra: (
        <a href="https://t.me/zariasocialboost" target="_blank" rel="noreferrer" className="mt-3 inline-block text-sm font-semibold text-primary underline-offset-4 hover:underline">
          @zariasocialboost
        </a>
      ),
    },
  ];
  return (
    <section aria-label="Why choose Zaria" className="bg-brand-gradient py-12 md:py-16">
      <div className="mx-auto max-w-6xl px-5">
        <div className="text-center text-primary-foreground">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] opacity-80">Why Zaria</p>
          <h2 className="mt-3 text-3xl leading-[1.4] md:text-4xl">ဘာကြောင့် Zaria ကို ရွေးသင့်လဲ</h2>
        </div>
        <div className="mt-8 grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 lg:grid-cols-4">
          {cards.map((c) => (
            <article key={c.title} className="rounded-3xl bg-white p-5 text-neutral-900 shadow-sm dark:bg-card dark:text-card-foreground">
              <span className="flex size-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <c.icon aria-hidden="true" className="size-5" />
              </span>
              <h3 className="mt-4 text-lg font-semibold leading-[1.6]">{c.title}</h3>
              <p className="mt-1.5 text-sm leading-[1.85] text-neutral-600 dark:text-muted-foreground">{c.text}</p>
              {c.extra}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export const TrustBadges = WhyChoose;

export function HowItWorks() {
  return (
    <section aria-labelledby="how-it-works" className="mx-auto max-w-6xl px-5 py-12 md:py-16">
      <p className="eyebrow leading-[1.9]">How it works · ဘယ်လိုအလုပ်လုပ်လဲ</p>
      <h2 id="how-it-works" className="mt-3 text-3xl leading-[1.55] md:text-4xl">
        သုံးဆင့်တည်းနဲ့ စလို့ရပြီ
      </h2>
      <div data-cascade className="mt-7 grid gap-4 md:grid-cols-3">
        {steps.map((step, i) => (
          <article key={step.title} className="glass rounded-3xl p-5 md:p-6">
            <div className="flex items-center justify-between">
              <span className="flex size-11 items-center justify-center rounded-2xl border border-border text-primary">
                <step.icon aria-hidden="true" className="size-5" />
              </span>
              <span className="num text-xs text-accent">0{i + 1}</span>
            </div>
            <h3 className="mt-4 text-2xl leading-[1.6]">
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
