import { useEffect, useRef, useState } from "react";
import { Bot, Send, X } from "lucide-react";

type Msg = { from: "ai" | "user"; text: string };

const TELEGRAM = "https://t.me/zariasocialboost";

const QUICK = [
  "Top up လုပ်နည်း",
  "Order တင်နည်း",
  "ဈေးနှုန်း ဘယ်လိုကြည့်ရမလဲ",
  "Refund ရလား",
  "လူနဲ့ ပြောချင်တယ်",
];

function answer(raw: string): string {
  const q = raw.toLowerCase();
  const has = (...words: string[]) => words.some((w) => q.includes(w));
  if (has("top up", "topup", "kpay", "kbz", "wave", "ငွေဖြည့်", "ငွေသွင်း", "ပိုက်ဆံ"))
    return "KBZPay / WavePay နဲ့ အနည်းဆုံး 1,000 Ks ကနေ top up လုပ်နိုင်ပါတယ်။ Sign in ဝင်ပြီး Add Funds စာမျက်နှာမှာ ငွေလွှဲရမယ့် နံပါတ်ကို ကြည့်ပါ၊ လွှဲပြီးရင် ပြေစာပုံနဲ့ တင်ပေးပါ။ Admin approve လုပ်ပြီးရင် wallet ထဲ ငွေဝင်ပါမယ်။";
  if (has("order", "မှာ", "ဝယ်", "တင်နည်း"))
    return "Order တင်နည်း: ၁) Account ဖွင့်ပြီး sign in ဝင်ပါ ၂) KBZPay/WavePay နဲ့ top up လုပ်ပါ ၃) New Order မှာ platform ရွေး၊ service ရွေး (Service ID နဲ့လည်း ရှာလို့ရပါတယ်) ၄) ကိုယ့် video/page/channel link ထည့်၊ quantity သတ်မှတ်ပြီး total စစ်ကာ Place order နှိပ်ပါ။";
  if (has("price", "ဈေး", "ဘယ်လောက်", "rate"))
    return "ဈေးနှုန်းတွေကို homepage catalogue မှာ ကျပ်ငွေနဲ့ ရှင်းရှင်းပြထားပါတယ်။ အများစုက 1,000 အတွက် ဈေးဖြစ်ပြီး 'per item' လို့ ရေးထားရင် တစ်ခုချင်းဈေးပါ။ Service ID ရိုက်ရှာရင် အဲ့ဒီ service ကို တိုက်ရိုက်တွေ့ပါမယ်။";
  if (has("refund", "ပြန်အမ်း", "ငွေပြန်"))
    return "Provider က order ကို ပယ်ချရင် wallet ထဲကို ငွေ အလိုအလျောက် ပြန်ဝင်ပါတယ်။ အခြေအနေ မရှင်းရင် Orders စာမျက်နှာကနေ support ticket တင်ပါ၊ ဒါမှမဟုတ် Telegram @zariasocialboost ကို order ID နဲ့ ဆက်သွယ်ပါ။";
  if (has("cancel", "refill", "ဖျက်", "ပြန်ဖြည့်"))
    return "Orders စာမျက်နှာမှာ order တစ်ခုချင်းစီအောက်က Cancel / Refill တောင်းရန် button ရှိပါတယ်။ နှိပ်လိုက်ရင် support ticket စာမျက်နှာကို ရောက်ပြီး အကြောင်းအရာ ရေးပို့နိုင်ပါတယ်။";
  if (has("time", "ကြာ", "ဘယ်တော့", "မြန်"))
    return "ကြာချိန်က service တစ်ခုချင်းစီအလိုက် ကွာပါတယ်။ Catalogue နဲ့ New Order description မှာ average time ပြထားပါတယ် — အဲ့ဒါက ခန့်မှန်းချက်ဖြစ်ပြီး deadline အတိအကျတော့ မဟုတ်ပါဘူး။ Order status ကို Orders စာမျက်နှာမှာ စစ်နိုင်ပါတယ်။";
  if (has("balance", "လက်ကျန်", "wallet"))
    return "Wallet balance ကို sign in ဝင်ထားရင် header နဲ့ Dashboard မှာ မြင်ရပါတယ်။ Balance မလောက်ရင် order တင်လို့ မရပါဘူး — အရင် top up လုပ်ပါ။";
  if (has("account", "sign", "register", "အကောင့်"))
    return "အကောင့်ဖွင့်တာ အခမဲ့ပါ။ Sign in / Get started ကနေ email နဲ့ password (အနည်းဆုံး ၈ လုံး) နဲ့ ဖွင့်နိုင်ပါတယ်။ Password မေ့ရင် sign in စာမျက်နှာက reset ကို သုံးပါ။";
  if (has("human", "လူ", "telegram", "support", "အကူအညီ", "ပြော"))
    return "လူနဲ့ တိုက်ရိုက်ပြောချင်ရင် Telegram @zariasocialboost ကို ဆက်သွယ်ပါ။ Order အကြောင်းဆိုရင် Order ID လေး ထည့်ပို့ပေးရင် ပိုမြန်ပါတယ်။";
  if (has("hello", "hi", "မင်္ဂလာ", "နေကောင်း"))
    return "မင်္ဂလာပါ 👋 ZARIA AI Support ပါ။ Top up၊ order တင်နည်း၊ ဈေးနှုန်း၊ refund စတာတွေ မေးနိုင်ပါတယ်။";
  if (has("tiktok", "facebook", "instagram", "youtube"))
    return "TikTok, Facebook, Instagram, Telegram service တွေ ရှိပါတယ်။ Homepage catalogue မှာ platform အလိုက် စစ်ကြည့်နိုင်ပြီး Service ID နဲ့လည်း ရှာနိုင်ပါတယ်။ ဘယ် platform အတွက် ဘာလိုချင်တာလဲ ပြောပြပါ။";
  return "အဲ့ဒါကို အတိအကျ မဖြေနိုင်သေးပါဘူး 🙏 Top up / order / ဈေးနှုန်း / refund အကြောင်း မေးကြည့်ပါ၊ ဒါမှမဟုတ် Telegram @zariasocialboost မှာ လူနဲ့ တိုက်ရိုက်မေးနိုင်ပါတယ်။";
}

export function AiSupportWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [msgs, setMsgs] = useState<Msg[]>([
    { from: "ai", text: "မင်္ဂလာပါ 👋 ZARIA AI Support ပါ။ ဘာကူညီပေးရမလဲ?" },
  ]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [msgs, open]);

  const ask = (text: string) => {
    const t = text.trim();
    if (!t) return;
    setMsgs((m) => [...m, { from: "user", text: t }, { from: "ai", text: answer(t) }]);
    setInput("");
  };

  return (
    <>
      {open && (
        <div className="fixed bottom-40 right-4 z-[60] flex max-h-[70dvh] w-[min(92vw,24rem)] flex-col overflow-hidden rounded-[1.75rem] border border-white/60 bg-white/95 shadow-2xl shadow-blue-500/25 backdrop-blur-xl sm:bottom-24 dark:border-white/10 dark:bg-slate-900/95">
          <div className="flex items-center gap-3 bg-brand-gradient px-4 py-3 text-white">
            <span className="relative flex size-10 items-center justify-center rounded-full bg-white/20">
              <Bot className="size-6" />
              <span className="absolute -right-0.5 -top-0.5 size-3 rounded-full border-2 border-white bg-emerald-400" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold leading-tight">ZARIA AI Support</p>
              <p className="text-xs opacity-90">24/7 · မြန်မာ / English</p>
            </div>
            <button type="button" aria-label="Close AI support" onClick={() => setOpen(false)} className="rounded-full p-1.5 hover:bg-white/20">
              <X className="size-5" />
            </button>
          </div>

          <div ref={scrollRef} className="flex-1 space-y-2.5 overflow-y-auto px-3.5 py-3">
            {msgs.map((m, i) => (
              <div key={i} className={m.from === "user" ? "flex justify-end" : "flex justify-start"}>
                <p className={m.from === "user"
                  ? "max-w-[85%] whitespace-pre-line rounded-2xl rounded-br-md bg-brand-gradient px-3.5 py-2.5 text-sm leading-relaxed text-white shadow-md shadow-blue-500/20"
                  : "max-w-[85%] whitespace-pre-line rounded-2xl rounded-bl-md bg-blue-50 px-3.5 py-2.5 text-sm leading-relaxed text-slate-800 dark:bg-slate-800 dark:text-slate-100"}>
                  {m.text}
                </p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5 px-3.5 pb-2">
            {QUICK.map((q) => (
              <button key={q} type="button" onClick={() => ask(q)} className="rounded-full border border-blue-200 bg-blue-50/70 px-3 py-1.5 text-xs font-medium text-blue-700 transition hover:bg-blue-100 active:scale-95 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-300">
                {q}
              </button>
            ))}
          </div>

          <form
            className="flex items-center gap-2 border-t border-blue-100 px-3 py-2.5 dark:border-white/10"
            onSubmit={(e) => { e.preventDefault(); ask(input); }}
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="မေးခွန်းရေးပါ…"
              aria-label="Ask AI support"
              className="min-w-0 flex-1 rounded-full border border-blue-100 bg-blue-50/60 px-4 py-2.5 text-sm outline-none focus:border-blue-400 focus:bg-white dark:border-white/10 dark:bg-slate-800"
            />
            <button type="submit" aria-label="Send" className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-gradient text-white shadow-lg shadow-blue-500/30 transition hover:scale-105 active:scale-95">
              <Send className="size-4.5" />
            </button>
          </form>

          <a href={TELEGRAM} target="_blank" rel="noreferrer" className="block bg-blue-50 px-4 py-2.5 text-center text-xs font-semibold text-blue-700 hover:bg-blue-100 dark:bg-slate-800 dark:text-blue-300">
            Telegram မှာ လူနဲ့ပြောမယ် · @zariasocialboost
          </a>
        </div>
      )}

      <button
        type="button"
        aria-label="AI Support"
        onClick={() => setOpen((o) => !o)}
        className="fixed bottom-24 right-4 z-[60] flex size-14 items-center justify-center rounded-full bg-brand-gradient text-white shadow-xl shadow-blue-500/40 ring-4 ring-blue-400/20 transition hover:scale-105 active:scale-95 sm:bottom-5 sm:right-5"
      >
        <Bot className="size-7" />
        <span className="absolute right-0.5 top-0.5 size-3.5 rounded-full border-2 border-white bg-emerald-400" />
      </button>
    </>
  );
}
