import { useEffect, useState } from "react";
export type Lang = "my" | "en";
export const getLang = (): Lang => (typeof localStorage !== "undefined" && localStorage.getItem("zaria-lang") === "en" ? "en" : "my");
export function setLanguage(lang: Lang) { localStorage.setItem("zaria-lang", lang); window.location.reload(); }
export function useLanguage() {
  const [lang, setLangState] = useState<Lang>(getLang);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  return { lang, setLang: setLanguage, en: lang === "en" };
}
const MY_EN: Record<string,string> = {
 "ဆက်တင်များ": "Settings",
 "ဆက်တင်ပိတ်ရန်": "Close settings",
 "မျက်နှာပြင်အရောင်": "Appearance",
 "အလင်း": "Light",
 "အမှောင်": "Dark",
 "စာနှင့် မျက်နှာပြင်အရွယ်": "Text & display size",
 "သင့်အတွက် ဖတ်ရလွယ်အောင် ချိန်ပါ": "Adjust for easy reading",
 "စာလုံး သေးအောင်": "Smaller text",
 "စာလုံး ကြီးအောင်": "Larger text",
 "ပုံမှန်အရွယ်": "Normal size",
 "သေးသောအရွယ်": "Small size",
 "ကြီးသောအရွယ်": "Large size",
 "စာလုံးအရွယ် ရာခိုင်နှုန်း": "Text size percent",
 "သေး": "Small",
 "ကြီး": "Large",
 "မူလ 100%": "Reset 100%",
 "ဖောင့်ပုံစံ": "Font style",
 "ဘာသာစကား": "Language",
 "မြန်မာ": "Myanmar",
 "မြန်မာအတွက် Social Media Service": "Social Media Services for Myanmar",
 "TikTok, Facebook, Instagram နဲ့ Telegram အတွက် Like, View, Follower, Member စတာတွေ ဝယ်နိုင်ပါတယ်။ ဈေးကို ကျပ်နဲ့ ပြထားပါတယ်။ KBZPay / WavePay နဲ့ 1,000 Ks ကနေ ငွေဖြည့်နိုင်ပါတယ်။": "Buy Likes, Views, Followers and Members for TikTok, Facebook, Instagram and Telegram. Prices are shown in Kyat. Top up with KBZPay / WavePay from 1,000 Ks.",
 "အကောင့် ဝင်ထားပါတယ်": "You are signed in",
 "Dashboard ကနေ order နဲ့ wallet ကို စစ်နိုင်ပါတယ်။": "Check your orders and wallet from the Dashboard.",
 "Order အသစ်": "New order",
 "ငွေဖြည့်မယ်": "Add funds",
 "အကောင့် ဝင်ပါ": "Sign in",
 "အကောင့် ဝင်မယ်": "Sign in",
 "အကောင့်ဖွင့်ပါ": "Create account",
 "အကောင့် ဖွင့်မယ်": "Create account",
 "အကောင့်ဝင်ပြီး ငွေဖြည့်၊ order တင်နိုင်ပါတယ်။ ငွေဖြည့်တာ 1,000 Ks ကနေ စပါတယ်။": "Sign in to top up and place orders. Top-ups start from 1,000 Ks.",
 "KBZPay / WavePay · Balance မလောက်ရင် order မတင်ပါ": "KBZPay / WavePay · No order if balance is insufficient",
 "ဈေးနှုန်းများ ကြည့်မယ်": "View prices",
 "1,000 Ks ကနေ စတင်": "Start from 1,000 Ks",
 "ဈေးကို ကျပ်နဲ့ ပြထားတယ်": "Prices shown in Kyat",
 "ဈေးနှုန်းများ": "Prices",
 "ဝန်ဆောင်မှုနှင့် ဈေးနှုန်းများ": "Services & prices",
 "ဈေးနှုန်းများကို အခု 1,000 အတွက် ပြထားပါတယ်။ Per item လို့ ရေးထားရင် တစ်ခုချင်းဈေးပါ။": "Prices are shown per 1,000. If it says per item, that is the price for one.",
 "ဒီ website က ဘာလုပ်ပေးတာလဲ?": "What does this website do?",
 "TikTok, Facebook, Instagram, Telegram အတွက် Like, View, Follower, Member စတာတွေ ဝယ်နိုင်တဲ့ website ပါ။": "A website to buy Likes, Views, Followers and Members for TikTok, Facebook, Instagram and Telegram.",
 "ဘယ် platform တွေအတွက်လဲ?": "Which platforms?",
 "ဘယ်လို order တင်ရမလဲ?": "How do I place an order?",
 "အကောင့်ဖွင့်ပါ → service ရွေးပါ → ကိုယ့် video/account link ထည့်ပါ → စုစုပေါင်း ဈေးစစ်ပြီး Place order နှိပ်ပါ။": "Create an account → choose a service → add your video/account link → check the total and tap Place order.",
 "ဘယ်လို ငွေဖြည့်ရမလဲ?": "How do I top up?",
 "KBZPay / WavePay နဲ့ 1,000 Ks ကနေ ဖြည့်နိုင်ပါတယ်။ Add Funds မှာ လွှဲပြီး ပြေစာပုံ တင်ပါ။ Admin စစ်ပြီး approve လုပ်မှ wallet ထဲ ငွေဝင်ပါတယ်။": "Top up with KBZPay / WavePay from 1,000 Ks. Transfer in Add Funds and upload the receipt. Money enters your wallet after admin approval.",
 "Website အကြောင်း": "About the website",
 "အချက်အလက်များ": "Information",
 "Zaria မှာ ဘာတွေ ရနိုင်လဲ": "What you can get at Zaria",
 "Order မတင်ခင် စုစုပေါင်း ဘယ်လောက် ကျမလဲ အရင် မြင်ရပါတယ်။": "See the total cost before placing an order.",
 "Balance မလောက်ရင် order မတင်ဘူး": "No order if balance is insufficient",
 "ငွေ မလောက်ရင် order မသွားပါဘူး။ အရင် ငွေဖြည့်ရပါမယ်။": "If balance is insufficient, the order will not go through. Top up first.",
 "Telegram မှာ မေးနိုင်တယ်": "Ask on Telegram",
 "မေးချင်တာရှိရင် @zariasocialboost ကို ဆက်သွယ်နိုင်ပါတယ်။": "Contact @zariasocialboost if you have questions.",
 "ဝန်ဆောင်မှုနဲ့ ဈေးနှုန်း": "Services & prices",
 "ဈေး၊ အနည်းဆုံး/အများဆုံး ပမာဏကို အရင် ကြည့်နိုင်ပါတယ်။": "Check price and min/max quantity first.",
 "ဝန်ဆောင်မှုများ ကြည့်မယ်": "View services",
 "အကူအညီ တောင်းရန်": "Get help",
 "Order အကြောင်း မေးချင်ရင် ဒီကနေ ပို့ပြီး မေးနိုင်ပါတယ်။": "Send a message here about your order.",
 "အကူအညီ ရယူရန်": "Get help",
 "စည်းမျဉ်းများ": "Terms",
 "စည်းမျဉ်းနဲ့ refund အကြောင်း အရင် ဖတ်နိုင်ပါတယ်။": "Read the terms and refund policy first.",
 "စည်းမျဉ်းများ ကြည့်မယ်": "View terms",
 "Order မတင်ခင် စစ်ပါ": "Check before ordering",
 "အရင် စစ်ပြီးမှ order တင်ပါ": "Check first, then order",
 "ဈေးနဲ့ စည်းမျဉ်းကို အရင် ကြည့်ပါ။": "Check prices and terms first.",
 "အကောင့်ဝင်": "Sign in",
 "ဝန်ဆောင်မှုရွေး": "Choose service",
 "Order တင်": "Place order",
 "အဆင့် ၃ ဆင့်": "3 steps",
 "Order တင်နည်း": "How to order",
 "မေးလေ့ရှိတဲ့ မေးခွန်းများ": "Frequently asked questions",
 "သိချင်တာတွေ": "Questions",
 "နောက်ထပ် မေးချင်တာရှိရင်": "If you have more questions, contact",
 "ကို ဆက်သွယ်ပါ။": ".",
 "အကောင့်ဖွင့်ပြီး sign in ဝင်ပါ။": "Create an account and sign in.",
 "KBZPay / WavePay နဲ့ 1,000 Ks ကနေ ငွေဖြည့်နိုင်ပါတယ်။": "Top up with KBZPay / WavePay from 1,000 Ks.",
 "Service ရွေး၊ link ထည့်ပြီး စုစုပေါင်း ဈေးကို စစ်ပြီးမှ order တင်ပါ။": "Choose a service, add your link, check the total, then place the order.",
 "ငွေ ဘယ်လိုပေးရမလဲ?": "How do I pay?",
 "KBZPay / WavePay နဲ့ ငွေဖြည့်နိုင်ပါတယ်။ လွှဲရမယ့် နံပါတ်ကို sign in ဝင်ပြီး Add Funds စာမျက်နှာမှာ ကြည့်ပါ။": "Top up with KBZPay / WavePay. Sign in and see the transfer number on the Add Funds page.",
 "အနည်းဆုံး ငွေ ဘယ်လောက် ဖြည့်ရမလဲ?": "What is the minimum top-up?",
 "1,000 Ks ကနေ ဖြည့်နိုင်ပါတယ်။ Order ဖိုးကို wallet balance ထဲက ဖြတ်ပါတယ်။": "From 1,000 Ks. Order cost is deducted from your wallet balance.",
 "Order က ဘယ်လောက်ကြာမလဲ?": "How long does an order take?",
 "Service တစ်ခုနဲ့ တစ်ခု ကြာချိန် မတူပါဘူး။ Service မှာ ပြထားတဲ့ average time က ခန့်မှန်းချိန်ပါ၊ အတိအကျ မဟုတ်ပါဘူး။ Order အခြေအနေကို Orders စာမျက်နှာမှာ စစ်နိုင်ပါတယ်။": "Time varies by service. Average time is an estimate, not exact. Check order status on the Orders page.",
 "Refund ရလား?": "Can I get a refund?",
 "Order ကို provider က ပယ်ချရင် ငွေ wallet ထဲ ပြန်ဝင်ပါတယ်။ တခြား အခြေအနေတွေကတော့ Refund စာမျက်နှာမှာ ဖတ်ပါ။ မရှင်းရင် Order ID နဲ့ support ကို မေးပါ။": "If the provider rejects an order, money returns to your wallet. Read the Refund page for other cases. Ask support with your Order ID if unclear.",
 "အကူအညီ လိုရင် ဘယ်ကို ဆက်သွယ်ရမလဲ?": "Who do I contact for help?",
 "Telegram @zariasocialboost ကို ဆက်သွယ်ပါ။ Order အကြောင်းဆိုရင် Order ID ထည့်ပို့ပါ။": "Contact Telegram @zariasocialboost. Include your Order ID for order questions.",
 "1,000 Ks ကနေ ငွေဖြည့်နိုင်ပါတယ်။": "Top up from 1,000 Ks.",
 "ဝန်ဆောင်မှုရွေးချယ်ရန် လမ်းညွှန် (Service terms)": "Guide to choosing services (Service terms)",
 "NR သည် ပုံမှန်အားဖြင့် No Refill (ပြန်ဖြည့်မပေး)၊ ND / NonDrop သည် ပြန်မကျရန် ရည်ရွယ်သည့် service ဖြစ်သည်။ လုံးဝမကျဟု အာမခံခြင်းမဟုတ်ပါ။ Supplier description ကို စစ်ပါ။": "NR usually means No Refill. ND / NonDrop aims not to drop, but is not a guarantee. Check the supplier description.",
 "လျော့သွားသည့် ပမာဏကို သတ်မှတ်ကာလနှင့် စည်းကမ်းအတွင်း ပြန်ဖြည့်ပေးခြင်းပါ။ Service တိုင်း မပါဝင်ပါ။": "Refilling the dropped amount within the stated period and rules. Not included in every service.",
 "တစ်ခါတည်းမပို့ဘဲ အချိန်ခြား၍ အပိုင်းလိုက်ပို့ခြင်းပါ။ ရရှိနိုင်မှုကို description တွင် စစ်ပါ။": "Delivering in parts over time instead of all at once. Check availability in the description.",
 "စတင်မြန်ရန် ရည်ရွယ်ခြင်းပါ။ ချက်ချင်းပြီးစီးမည်ဟု အာမခံခြင်းမဟုတ်ပါ။": "Aims to start fast. It does not guarantee instant completion.",
 "ယခင် orders အပေါ် အခြေခံသည့် ပျမ်းမျှကြာချိန်ပါ။ ခန့်မှန်းချက်သာဖြစ်ပြီး deadline မဟုတ်ပါ။": "Average time based on past orders. It is an estimate, not a deadline.",
 "Supplier ၏ server / service အမျိုးအစား ခွဲခြားသည့် label များပါ။ အရည်အသွေးအဆင့်ဟု မယူဆပါနှင့်။ အသေးစိတ်ကို description တွင် စစ်ပါ။": "Labels for the supplier server/service type. Do not treat them as quality levels. Check the description.",
 "အမျိုးအစား:": "Category:",
 "Description ဖတ်ရန်": "Read description",
 "ကိုယ့် Order များ": "My Orders",
 "Order အခြေအနေကို ဒီမှာ စစ်နိုင်ပါတယ်။ ပြဿနာရှိရင် Order ID နဲ့": "Check order status here. If there is a problem, contact",
 "ကို ဆက်သွယ်ပါ": "support with your Order ID",
 "အခြေအနေ ပြန်စစ်မယ်": "Refresh status",
 "အားလုံး": "All",
 "Order ID / service ရှာပါ": "Search Order ID / service",
 "Order မရှိသေးပါ။": "No orders yet.",
 "လက်ခံပြီး": "Received",
 "လုပ်နေဆဲ": "In progress",
 "ပြီးဆုံး": "Completed",
 "Cancel တောင်းမယ်": "Request cancel",
 "Refill တောင်းမယ်": "Request refill",
 "Wallet history · ပိုက်ဆံအဝင်အထွက်": "Wallet history",
 "Order သုံးငွေ": "Order spending",
 "မှတ်တမ်း မရှိသေးပါ။": "No records yet.",
 "ဖြည့်ပြီး Telegram ကနေ ပို့ပါ။ Screenshot ရှိရင် Telegram မှာ တွဲပို့ပေးပါ။": "Fill this in and send via Telegram. Attach a screenshot on Telegram if you have one.",
 "ဥပမာ #12345": "e.g. #12345",
 "ဥပမာ 1665": "e.g. 1665",
 "ပြဿနာ အသေးစိတ်": "Problem details",
 "ဘာဖြစ်နေလဲ ရေးပေးပါ": "Describe the problem",
 "Telegram ကနေ ပို့မယ်": "Send via Telegram",
 "ပိတ်မယ်": "Close",
 "စစ်နေပါတယ်…": "Checking…",
 "မေးခွန်းရေးပါ…": "Type your question…",
 "Telegram မှာ လူနဲ့ပြောမယ် · @zariasocialboost": "Talk to a person on Telegram · @zariasocialboost",
 "Top up လုပ်နည်း": "How to top up",
 "TikTok Likes ဈေး": "TikTok Likes price",
 "Beginner ရှင်းပြ": "Beginner guide",
 "Per 1000 ဘာလဲ": "What is per 1000?",
 "လူနဲ့ ပြောချင်တယ်": "Talk to a person",
 "မင်္ဂလာပါ 👋 ZARIA AI Support ပါ။ ဘာကူညီပေးရမလဲ?": "Hello 👋 This is ZARIA AI Support. How can I help?",
 "မင်္ဂလာပါ 👋 ZARIA AI Support ပါ။ Top up၊ order တင်နည်း၊ service ဈေးနှုန်း၊ refund စတာတွေ မေးနိုင်ပါတယ်။": "Hello 👋 This is ZARIA AI Support. Ask about top-ups, ordering, prices and refunds.",
 "ငွေဖြည့်ပါ": "Top up",
 "Order တင်ပါ": "Place order"
};
const EN_MY: Record<string,string> = {
 "Services": "ဝန်ဆောင်မှုများ",
 "Orders": "Order များ",
 "Order": "Order တင်",
 "Add Funds": "ငွေဖြည့်",
 "Menu": "မီနူး",
 "Sign in": "အကောင့် ဝင်မယ်",
 "Get started": "စတင်မယ်",
 "Create account": "အကောင့် ဖွင့်မယ်",
 "Dashboard": "Dashboard",
 "New order": "Order အသစ်",
 "Home": "ပင်မ",
 "Support": "အကူအညီ",
 "Search": "ရှာပါ",
 "Choose a service": "Service ရွေးပါ",
 "Place order": "Order တင်မယ်",
 "Quantity": "အရေအတွက်",
 "Target link": "Link ထည့်ပါ",
 "Total": "စုစုပေါင်း",
 "Balance": "လက်ကျန်ငွေ",
 "Log out": "ထွက်မယ်",
 "Settings": "ဆက်တင်များ",
 "English": "English"
};
const sorted = Object.entries(MY_EN).sort((a,b)=>b[0].length-a[0].length);
function translateText(text: string, lang: Lang): string {
  const trimmed = text.trim();
  if (lang === "my") { const hit = EN_MY[trimmed]; return hit ? text.replace(trimmed, hit) : text; }
  let out = text;
  for (const [my,en] of sorted) if (out.includes(my)) out = out.split(my).join(en);
  return out;
}
export function initLanguageTranslator() {
  if (typeof document === "undefined") return () => {};
  const lang = getLang();
  document.documentElement.lang = lang;
  let busy = false;
  const apply = (root: Node) => {
    if (busy) return; busy = true;
    try {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      const nodes: Text[] = [];
      while (walker.nextNode()) nodes.push(walker.currentNode as Text);
      for (const n of nodes) {
        const p = n.parentElement;
        if (!p || ["SCRIPT","STYLE","TEXTAREA"].includes(p.tagName)) continue;
        const next = translateText(n.nodeValue || "", lang);
        if (next !== n.nodeValue) n.nodeValue = next;
      }
      const els = (root instanceof Element ? [root, ...root.querySelectorAll("*")] : [...document.querySelectorAll("*")]) as Element[];
      for (const el of els) for (const attr of ["placeholder","aria-label","title"]) {
        const v = el.getAttribute?.(attr); if (!v) continue;
        const next = translateText(v, lang); if (next !== v) el.setAttribute(attr, next);
      }
    } finally { busy = false; }
  };
  apply(document.body);
  const obs = new MutationObserver((ms) => { for (const m of ms) { if (m.type === "characterData") apply(m.target.parentNode || document.body); m.addedNodes.forEach((n)=>apply(n)); } });
  obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  return () => obs.disconnect();
}
