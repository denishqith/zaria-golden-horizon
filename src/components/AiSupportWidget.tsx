import { useEffect, useRef, useState } from "react";
import { Bot, Send, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { formatKs, isPerItem, serviceCharge } from "@/lib/pricing";

type Msg = { from: "ai" | "user"; text: string };

const TELEGRAM = "https://t.me/zariasocialboost";

const QUICK = [
  "Top up လုပ်နည်း",
  "Order တင်နည်း",
  "TikTok Likes ဈေး",
  "Beginner ရှင်းပြ",
  "Per 1000 ဘာလဲ",
  "လူနဲ့ ပြောချင်တယ်",
];

const OFF_TOPIC =
  "ကျွန်တော်က ZARIA အကြောင်းပဲ ဖြေပေးနိုင်ပါတယ် 🙏 Top up၊ order တင်နည်း၊ service ဈေးနှုန်း (ဥပမာ “TikTok Likes ဈေး” သို့မဟုတ် “Service ID 1720”)၊ refund စတာတွေ မေးနိုင်ပါတယ်။";

const PLATFORMS: Array<[string, string[]]> = [
  ["TikTok", ["tiktok", "tik tok", "တစ်တော့"]],
  ["Facebook", ["facebook", "fb", "ဖေ့စ်ဘွတ်"]],
  ["Instagram", ["instagram", "ig", "အင်စတာ"]],
  ["Telegram", ["telegram", "tg", "တယ်လီဂရမ်"]],
  ["YouTube", ["youtube", "yt", "ယူကျု"]],
];

const TYPES: Array<[string, string[]]> = [
  ["Likes", ["like", "လိုက်"]],
  ["Views", ["view", "ကြည့်"]],
  ["Followers", ["follower", "follow", "ဖော်လို"]],
  ["Members", ["member", "မန်ဘာ"]],
  ["Reactions", ["reaction", "react"]],
  ["Shares", ["share", "ရှဲ"]],
  ["Comments", ["comment", "ကွန်မန့်"]],
  ["Subscribers", ["subscriber", "subscribe"]],
];

function findIn(q: string, table: Array<[string, string[]]>): string | null {
  for (const [name, words] of table) {
    if (words.some((w) => q.includes(w))) return name;
  }
  return null;
}

type ServiceRow = {
  api_service_id: number;
  name: string;
  category: string;
  selling_rate: number | string;
  min_order: number;
  max_order: number;
  average_time?: string | null;
};

function serviceLine(s: ServiceRow, quantity: number | null): string {
  const unit = isPerItem(s) ? "တစ်ခုချင်း" : "1,000 အတွက်";
  let line = `• ID ${s.api_service_id} — ${s.name}\n  ${formatKs(s.selling_rate)} (${unit}) · Min ${s.min_order.toLocaleString()} – Max ${s.max_order.toLocaleString()}`;
  if (s.average_time) line += ` · ပျမ်းမျှ ${s.average_time}`;
  if (quantity && quantity >= s.min_order && quantity <= s.max_order) {
    line += `\n  ${quantity.toLocaleString()} အတွက် စုစုပေါင်း ${formatKs(serviceCharge(quantity, s))}`;
  }
  return line;
}

const TYPE_EXPLAIN: Record<string, string> = {
  Likes: "Likes ဆိုတာ ကိုယ့် video/post ကို like လုပ်ပေးတာပါ။ Like များရင် video က လူကြိုက်များသလို မြင်ရပြီး ကြည့်တဲ့သူ ပိုစိတ်ဝင်စားနိုင်ပါတယ်။",
  Views: "Views ဆိုတာ ကိုယ့် video ကို ကြည့်ပေးတာပါ။ View များရင် video က လူသိများသလို မြင်ရပါတယ်။",
  Followers: "Followers ဆိုတာ ကိုယ့် account/page ကို follow လုပ်ပေးတာပါ။ Follower များရင် account က ယုံကြည်ရသလို မြင်ရပါတယ်။",
  Members: "Members ဆိုတာ ကိုယ့် Telegram channel/group ထဲကို လူဝင်ပေးတာပါ။ Member များရင် channel က အသက်ဝင်သလို မြင်ရပါတယ်။",
  Reactions: "Reactions ဆိုတာ ကိုယ့် post ကို ❤️ 👍 စတဲ့ reaction ပေးတာပါ။",
  Shares: "Shares ဆိုတာ ကိုယ့် video/post ကို share လုပ်ပေးတာပါ။",
  Comments: "Comments ဆိုတာ ကိုယ့် video/post အောက်မှာ comment ရေးပေးတာပါ။",
  Subscribers: "Subscribers ဆိုတာ ကိုယ့် channel ကို subscribe လုပ်ပေးတာပါ။",
};

function beginnerExplain(platform: string | null, type: string | null, rows: ServiceRow[]): string {
  const parts: string[] = [];
  if (type && TYPE_EXPLAIN[type]) parts.push(TYPE_EXPLAIN[type]);
  const first = rows[0];
  if (first && !isPerItem(first)) {
    parts.push(
      `ဈေးကို နားလည်အောင် ပြောရရင် — ပြထားတဲ့ ဈေးက 1,000 အတွက်ပါ။ ဥပမာ ${formatKs(first.selling_rate)} ဆိုရင် 1,000 ဝယ်ရင် ${formatKs(first.selling_rate)}၊ 500 ဝယ်ရင် တစ်ဝက် ${formatKs(serviceCharge(500, first))} ကျပါမယ်။`,
    );
  }
  if (first) {
    parts.push(
      `Min ${first.min_order.toLocaleString()} ဆိုတာ အနည်းဆုံး အဲ့လောက် ဝယ်ရမယ်လို့ ဆိုလိုတာပါ။ Beginner ဆိုရင် Min နဲ့ အရင် စမ်းဝယ်ကြည့်တာ အကောင်းဆုံးပါ။`,
    );
  }
  const nameText = rows.map((r) => r.name.toLowerCase()).join(" ");
  if (nameText.includes("non") && nameText.includes("drop") || nameText.includes("ပြန်မကျ")) {
    parts.push("“ပြန်မကျ / Non-drop” ဆိုတာ ဝယ်ထားတဲ့ အရေအတွက် ပြန်မလျော့ဘူးလို့ ဆိုလိုတာပါ။ ဒါပေမဲ့ platform စည်းကမ်းကြောင့် 100% အာမ မခံနိုင်ပါဘူး။");
  }
  if (nameText.includes("refill")) {
    parts.push("“Refill” ပါရင် အရေအတွက် လျော့သွားရင် ပြန်ဖြည့်ပေးတဲ့ အာမခံ ပါပါတယ်။");
  }
  if (nameText.includes("fyp")) {
    parts.push("“Source: FYP” ဆိုတာ For You Page ကနေ လာသလို ပုံစံမျိုးပါ။");
  }
  parts.push(
    "Order တင်ရင် ကိုယ့် video/account/channel link ထည့်ပေးရပါမယ်။ Account က public ဖြစ်နေရပါမယ် — private ဆိုရင် service ဝင်လို့ မရပါဘူး။ Password လုံးဝ မပေးရပါဘူး။",
  );
  return parts.join("\n\n");
}

async function serviceAnswer(q: string): Promise<string | null> {
  const idMatch = q.match(/(?:service\s*id|id)\s*#?\s*(\d{2,6})/) ?? q.match(/^\s*#?(\d{3,6})\s*$/);
  const platform = findIn(q, PLATFORMS);
  const type = findIn(q, TYPES);
  const qtyMatch = q.replace(/,/g, "").match(/(\d{2,7})\s*(?:ခု|likes?|views?|followers?|members?)?\s*(?:ဘယ်လောက်|ကျမလဲ|ကုန်မလဲ)/);
  const quantity = qtyMatch ? Number(qtyMatch[1]) : null;
  const wantsPrice = /ဈေး|ဘယ်လောက်|price|rate|cost|ကျမလဲ|ကုန်မလဲ/.test(q);

  if (!idMatch && !(platform && (type || wantsPrice))) return null;

  try {
    let query = supabase
      .from("services")
      .select("api_service_id,name,category,selling_rate,min_order,max_order,average_time")
      .eq("is_active", true)
      .is("deleted_at", null);
    if (idMatch) {
      query = query.eq("api_service_id", Number(idMatch[1]));
    } else {
      query = query.ilike("category", `%${platform}%`);
      if (type) query = query.ilike("name", `%${type}%`);
      query = query.order("selling_rate", { ascending: true }).limit(3);
    }
    const { data, error } = await query;
    if (error) throw error;
    const rows = (data ?? []) as ServiceRow[];
    if (!rows.length) {
      return idMatch
        ? `Service ID ${idMatch[1]} ကို မတွေ့ပါဘူး။ ID မှန်မမှန် ပြန်စစ်ပါ၊ ဒါမှမဟုတ် homepage catalogue မှာ ရှာကြည့်ပါ။`
        : `${platform}${type ? ` ${type}` : ""} service အခု မရှိသေးပါဘူး။ Homepage catalogue မှာ ရနိုင်တဲ့ service တွေ စစ်ကြည့်နိုင်ပါတယ်။`;
    }
    const head = idMatch
      ? "ဒီ service ပါ 👇"
      : `${platform}${type ? ` ${type}` : ""} ဈေးအသက်သာဆုံး ${rows.length} ခုပါ 👇`;
    const inferredType = type ?? findIn(rows[0].name.toLowerCase(), TYPES);
    return `${head}\n${rows.map((s) => serviceLine(s, quantity)).join("\n")}\n\n${beginnerExplain(platform, inferredType, rows)}\n\nOrder တင်ချင်ရင် New Order မှာ Service ID ရိုက်ရှာပြီး ရွေးနိုင်ပါတယ်။`;
  } catch {
    return "ဈေးနှုန်း စစ်လို့ မရသေးပါဘူး 🙏 Homepage catalogue မှာ Service ID နဲ့ ရှာကြည့်ပါ၊ ဒါမှမဟုတ် Telegram @zariasocialboost ကို မေးပါ။";
  }
}

function faqAnswer(raw: string): string | null {
  const q = raw.toLowerCase();
  const has = (...words: string[]) => words.some((w) => q.includes(w));

  if (has("hello", "hi", "မင်္ဂလာ", "နေကောင်း", "ဟိုင်း"))
    return "မင်္ဂလာပါ 👋 ZARIA AI Support ပါ။ Top up၊ order တင်နည်း၊ service ဈေးနှုန်း၊ refund စတာတွေ မေးနိုင်ပါတယ်။";
  if (has("ကျေးဇူး", "thank"))
    return "ရပါတယ် bro 🙏 နောက်ထပ် သိချင်တာ ရှိရင် မေးပါ။";
  if (has("per 1000", "per1000", "၁၀၀၀", "1000 အတွက်", "တစ်ထောင်"))
    return "“Per 1,000” ဆိုတာ ဈေးနှုန်းက အခု 1,000 အတွက် ဖြစ်တယ်လို့ ဆိုလိုတာပါ။ ဥပမာ ဈေး 10,000 Ks ဆိုရင် Like 1,000 ဝယ်ရင် 10,000 Ks၊ Like 500 ဝယ်ရင် တစ်ဝက် 5,000 Ks ပဲ ကျပါမယ်။ “Per item” လို့ ရေးထားရင်တော့ တစ်ခုချင်းဈေးပါ။";
  if (has("non-drop", "non drop", "ပြန်မကျ", "ပြန်ကျ"))
    return "“Non-drop / ပြန်မကျ” ဆိုတာ ဝယ်ထားတဲ့ Like/View/Follower အရေအတွက် ပြန်မလျော့ဘူးလို့ ဆိုလိုတာပါ။ ဈေးနည်းတဲ့ service တွေမှာ ပြန်ကျတတ်ပြီး၊ ပြန်မကျတဲ့ service က ဈေး ပိုများတတ်ပါတယ်။ ဒါပေမဲ့ platform စည်းကမ်းကြောင့် 100% အာမ မခံနိုင်ပါဘူး။";
  if (has("refill ဆိုတာ", "refill ဘာလဲ", "guarantee", "အာမခံ"))
    return "“Refill / Guarantee” ဆိုတာ သတ်မှတ်ရက်အတွင်း အရေအတွက် လျော့သွားရင် အခမဲ့ ပြန်ဖြည့်ပေးမယ်လို့ ဆိုလိုတာပါ။ Service description မှာ refill ပါမပါ အရင် ဖတ်ပါ — service တိုင်းမှာ မပါပါဘူး။";
  if (has("average time", "ကြာချိန် ဆိုတာ"))
    return "“Average time” ဆိုတာ order ပြီးဖို့ ပျမ်းမျှ ကြာချိန်ပါ။ ဥပမာ 2 hours ဆိုရင် အများအားဖြင့် ၂ နာရီဝန်းကျင် ကြာတတ်ပါတယ် — အတိအကျ deadline တော့ မဟုတ်ပါဘူး၊ စောတာလည်း ရှိသလို နောက်ကျတာလည်း ရှိပါတယ်။";
  if (has("min", "max", "အနည်းဆုံး ဝယ်"))
    return "“Min” ဆိုတာ အနည်းဆုံး ဝယ်ရမယ့် အရေအတွက်ပါ။ “Max” ဆိုတာ အများဆုံး ဝယ်နိုင်တဲ့ အရေအတွက်ပါ။ Beginner ဆိုရင် Min အရေအတွက်နဲ့ အရင် စမ်းကြည့်ပါ။";
  if (has("service ဆိုတာ", "service ဘာလဲ", "beginner", "အခုမှ စမှာ", "ဘယ်လို စရ", "မသိဘူး"))
    return "Service ဆိုတာ ကိုယ့် TikTok/Facebook/Telegram account ဒါမှမဟုတ် video အတွက် Like, View, Follower, Member စတာတွေ ဝယ်ပေးတာပါ။ Beginner အတွက် အဆင့်ဆင့် ပြောရရင် — ၁) Account ဖွင့်ပါ ၂) KBZPay/WavePay နဲ့ 1,000 Ks ကနေ top up လုပ်ပါ ၃) New Order မှာ ကိုယ်လိုချင်တဲ့ service ရွေးပါ ၄) ကိုယ့် video/account link ထည့်ပါ (public ဖြစ်ရပါမယ်၊ password မပေးရပါဘူး) ၅) Quantity နည်းနည်းနဲ့ အရင် စမ်းပြီး Place order နှိပ်ပါ။ ဘယ် platform အတွက် ဘာလိုချင်တာလဲ ပြောပြရင် service ရွေးပေးပါမယ် — ဥပမာ “TikTok Likes ဈေး”။";
  if (has("ဘယ် service", "ရွေးပေး", "အကောင်းဆုံး", "best"))
    return "အကောင်းဆုံး ဆိုတာ ကိုယ်လိုချင်တာပေါ် မူတည်ပါတယ်။ ဈေးသက်သာတာ လိုချင်ရင် ဈေးအနည်းဆုံး service၊ ပြန်မကျတာ လိုချင်ရင် “ပြန်မကျ / Non-drop” ပါတဲ့ service ရွေးပါ။ ဘယ် platform အတွက် ဘာလိုချင်တာလဲ ပြောပြပါ — ဥပမာ “TikTok Likes ဈေး” လို့ မေးရင် ဈေးအသက်သာဆုံး ၃ ခု ပြပေးပါမယ်။";
  if (has("top up", "topup", "kpay", "kbz", "wave", "ငွေဖြည့်", "ငွေသွင်း", "ပိုက်ဆံသွင်း", "ငွေလွှဲ"))
    return "KBZPay / WavePay နဲ့ အနည်းဆုံး 1,000 Ks ကနေ top up လုပ်နိုင်ပါတယ်။ Sign in ဝင်ပြီး Add Funds စာမျက်နှာမှာ ငွေလွှဲရမယ့် နံပါတ်ကို ကြည့်ပါ၊ လွှဲပြီးရင် ပြေစာပုံနဲ့ တင်ပေးပါ။ Admin approve လုပ်ပြီးရင် wallet ထဲ ငွေဝင်ပါမယ်။";
  if (has("approve", "မဝင်သေး", "pending", "စောင့်"))
    return "Top up တင်ပြီးရင် admin approve လုပ်မှ wallet ထဲ ဝင်ပါတယ်။ ပြေစာပုံနဲ့ transaction နောက်ဆုံး ၆ လုံး မှန်မမှန် စစ်ပါ။ ကြာနေရင် Telegram @zariasocialboost ကို ပြေစာပုံနဲ့ ဆက်သွယ်ပါ။";
  if (has("order status", "status", "အခြေအနေ", "ရောက်ပြီလား", "ပြီးပြီလား"))
    return "Order status ကို sign in ဝင်ပြီး Orders စာမျက်နှာမှာ စစ်နိုင်ပါတယ် — Pending / In progress / Completed ပြထားပါတယ်။ မရှင်းရင် Order ID နဲ့ Telegram @zariasocialboost ကို မေးပါ။";
  if (has("order", "မှာ", "ဝယ်", "တင်နည်း", "ဘယ်လိုလုပ်"))
    return "Order တင်နည်း: ၁) Account ဖွင့်ပြီး sign in ဝင်ပါ ၂) KBZPay/WavePay နဲ့ top up လုပ်ပါ ၃) New Order မှာ platform ရွေး၊ service ရွေး (Service ID နဲ့လည်း ရှာလို့ရပါတယ်) ၄) ကိုယ့် video/page/channel link ထည့်၊ quantity သတ်မှတ်ပြီး total စစ်ကာ Place order နှိပ်ပါ။";
  if (has("price", "ဈေး", "ဘယ်လောက်", "rate", "catalogue", "service တွေ"))
    return "ဈေးနှုန်းတွေကို homepage catalogue မှာ ကျပ်ငွေနဲ့ ရှင်းရှင်းပြထားပါတယ်။ အများစုက 1,000 အတွက် ဈေးဖြစ်ပြီး 'per item' လို့ ရေးထားရင် တစ်ခုချင်းဈေးပါ။ ဒီမှာလည်း “TikTok Likes ဈေး” သို့မဟုတ် “Service ID 1720” လို့ မေးရင် တိုက်ရိုက် စစ်ပေးပါမယ်။";
  if (has("refund", "ပြန်အမ်း", "ငွေပြန်"))
    return "Provider က order ကို ပယ်ချရင် wallet ထဲကို ငွေ အလိုအလျောက် ပြန်ဝင်ပါတယ်။ အခြေအနေ မရှင်းရင် Orders စာမျက်နှာကနေ support ticket တင်ပါ၊ ဒါမှမဟုတ် Telegram @zariasocialboost ကို order ID နဲ့ ဆက်သွယ်ပါ။";
  if (has("cancel", "refill", "ဖျက်", "ပြန်ဖြည့်", "ကျသွား", "လျော့"))
    return "Orders စာမျက်နှာမှာ order တစ်ခုချင်းစီအောက်က Cancel / Refill တောင်းရန် button ရှိပါတယ်။ နှိပ်လိုက်ရင် support ticket စာမျက်နှာကို ရောက်ပြီး အကြောင်းအရာ ရေးပို့နိုင်ပါတယ်။ Service တိုင်းမှာ refill guarantee မပါတာမို့ description ကို အရင် ဖတ်ပါ။";
  if (has("time", "ကြာ", "ဘယ်တော့", "မြန်", "start"))
    return "ကြာချိန်က service တစ်ခုချင်းစီအလိုက် ကွာပါတယ်။ Catalogue နဲ့ New Order description မှာ average time ပြထားပါတယ် — အဲ့ဒါက ခန့်မှန်းချက်ဖြစ်ပြီး deadline အတိအကျတော့ မဟုတ်ပါဘူး။ Order status ကို Orders စာမျက်နှာမှာ စစ်နိုင်ပါတယ်။";
  if (has("balance", "လက်ကျန်", "wallet", "မလောက်"))
    return "Wallet balance ကို sign in ဝင်ထားရင် header နဲ့ Dashboard မှာ မြင်ရပါတယ်။ Balance မလောက်ရင် order တင်လို့ မရပါဘူး — အရင် top up လုပ်ပါ။";
  if (has("password", "မေ့", "login မရ", "ဝင်မရ", "invalid"))
    return "Password မေ့ရင် Sign in စာမျက်နှာက “Forgot password?” ကို နှိပ်ပြီး email ထဲက link နဲ့ password အသစ် သတ်မှတ်ပါ။ Email မရောက်ရင် spam folder စစ်ပါ၊ မရသေးရင် Telegram @zariasocialboost ကို ဆက်သွယ်ပါ။";
  if (has("account", "sign", "register", "အကောင့်"))
    return "အကောင့်ဖွင့်တာ အခမဲ့ပါ။ Sign in / Get started ကနေ email နဲ့ password (အနည်းဆုံး ၈ လုံး) နဲ့ ဖွင့်နိုင်ပါတယ်။ Password မေ့ရင် sign in စာမျက်နှာက reset ကို သုံးပါ။";
  if (has("private", "link", "မှား"))
    return "Order တင်တဲ့ link က public ဖြစ်နေဖို့ လိုပါတယ် — private account/video ဆိုရင် service ဝင်လို့ မရပါဘူး။ Link မှားထည့်မိရင် order မစခင် Telegram @zariasocialboost ကို Order ID နဲ့ အမြန် ဆက်သွယ်ပါ။";
  if (has("lesson", "သင်တန်း", "channel", "လေ့လာ"))
    return "အခမဲ့ Digital Product သင်တန်းကို Telegram channel @zariadp မှာ လေ့လာနိုင်ပါတယ်။ Service update တွေကတော့ @zariasocialmedia မှာပါ။";
  if (has("api", "reseller", "mass order", "drip"))
    return "API reseller နဲ့ mass order က အခု မရသေးပါဘူး။ Website ကနေ order တစ်ခုချင်း တင်နိုင်ပါတယ်။";
  if (has("discount", "promo", "bonus", "လျှော့"))
    return "Promotion အကြောင်း အတိအကျ မပြောနိုင်ပါဘူး — Telegram @zariasocialboost မှာ admin ကို မေးကြည့်ပါ။";
  if (has("ယုံကြည်", "safe", "လုံခြုံ", "ban", "အန္တရာယ်"))
    return "ZARIA က KBZPay/WavePay နဲ့ ကျပ်ငွေ ဈေးနှုန်း ရှင်းရှင်းပြထားပြီး balance မလောက်ရင် order မတင်နိုင်အောင် ကာကွယ်ထားပါတယ်။ ဒါပေမဲ့ social service တွေမှာ platform စည်းကမ်းအရ အန္တရာယ် လုံးဝ မရှိဘူးလို့ အာမ မခံနိုင်ပါဘူး — quantity နည်းနည်းနဲ့ အရင် စမ်းကြည့်ဖို့ အကြံပေးပါတယ်။";
  if (has("human", "လူ", "telegram", "support", "အကူအညီ", "ပြော", "admin"))
    return "လူနဲ့ တိုက်ရိုက်ပြောချင်ရင် Telegram @zariasocialboost ကို ဆက်သွယ်ပါ။ Order အကြောင်းဆိုရင် Order ID လေး ထည့်ပို့ပေးရင် ပိုမြန်ပါတယ်။";
  if (has("tiktok", "facebook", "instagram", "youtube", "telegram service"))
    return "TikTok, Facebook, Instagram, Telegram service တွေ ရှိပါတယ်။ “TikTok Likes ဈေး” လို့ မေးရင် ဈေးအသက်သာဆုံး service တွေ စစ်ပေးပါမယ်။";
  if (has("zaria", "website", "web", "site"))
    return "ZARIA က Myanmar အတွက် social media service website ပါ — TikTok, Facebook, Instagram, Telegram service တွေကို KBZPay/WavePay နဲ့ ကျပ်ငွေနဲ့ ဝယ်နိုင်ပါတယ်။ ဘာသိချင်တာလဲ မေးပါ။";
  return null;
}

async function answer(raw: string): Promise<string> {
  const q = raw.toLowerCase().trim();
  const service = await serviceAnswer(q);
  if (service) return service;
  return faqAnswer(raw) ?? OFF_TOPIC;
}

export function AiSupportWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([
    { from: "ai", text: "မင်္ဂလာပါ 👋 ZARIA AI Support ပါ။ ဘာကူညီပေးရမလဲ?" },
  ]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [msgs, open, busy]);

  const ask = async (text: string) => {
    const t = text.trim();
    if (!t || busy) return;
    setMsgs((m) => [...m, { from: "user", text: t }]);
    setInput("");
    setBusy(true);
    try {
      const reply = await answer(t);
      setMsgs((m) => [...m, { from: "ai", text: reply }]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      {open && (
        <div className="fixed bottom-40 right-3 z-[80] flex w-[min(88vw,22rem)] max-h-[min(62dvh,calc(100dvh-14rem))] flex-col overflow-hidden rounded-[1.75rem] border border-white/60 bg-white/95 shadow-2xl shadow-blue-500/25 backdrop-blur-xl sm:bottom-24 sm:right-5 sm:w-96 dark:border-white/10 dark:bg-slate-900/95">
          <div className="flex items-center gap-3 bg-brand-gradient px-4 py-3 text-white">
            <span className="relative flex size-10 items-center justify-center rounded-full bg-white/20">
              <Bot className="size-6" />
              <span className="absolute -right-0.5 -top-0.5 size-3 rounded-full border-2 border-white bg-emerald-400" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold leading-tight">ZARIA AI Support</p>
              <p className="text-xs opacity-90">24/7 · မြန်မာ / English</p>
            </div>
            <button type="button" aria-label="Close AI support" onClick={() => setOpen(false)} className="flex shrink-0 items-center gap-1 rounded-full bg-white/20 px-3 py-2 text-xs font-bold hover:bg-white/30">
              <X className="size-4" /> ပိတ်မယ်
            </button>
          </div>

          <div ref={scrollRef} className="min-h-0 flex-1 space-y-2.5 overflow-y-auto px-3.5 py-3">
            {msgs.map((m, i) => (
              <div key={i} className={m.from === "user" ? "flex justify-end" : "flex justify-start"}>
                <p className={m.from === "user"
                  ? "max-w-[85%] whitespace-pre-line rounded-2xl rounded-br-md bg-brand-gradient px-3 py-2 text-[13px] leading-relaxed text-white shadow-md shadow-blue-500/20"
                  : "max-w-[85%] whitespace-pre-line rounded-2xl rounded-bl-md bg-blue-50 px-3 py-2 text-[13px] leading-relaxed text-slate-800 dark:bg-slate-800 dark:text-slate-100"}>
                  {m.text}
                </p>
              </div>
            ))}
            {busy && (
              <div className="flex justify-start">
                <p className="rounded-2xl rounded-bl-md bg-blue-50 px-3.5 py-2.5 text-sm text-slate-500 dark:bg-slate-800 dark:text-slate-300">
                  စစ်နေပါတယ်…
                </p>
              </div>
            )}
          </div>

          <div className="flex gap-1.5 overflow-x-auto px-3.5 pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {QUICK.map((q) => (
              <button key={q} type="button" onClick={() => ask(q)} className="shrink-0 rounded-full border border-blue-200 bg-blue-50/70 px-3 py-1.5 text-xs font-medium text-blue-700 transition hover:bg-blue-100 active:scale-95 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-300">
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
              className="min-w-0 flex-1 rounded-full border border-blue-100 bg-blue-50/60 px-4 py-2.5 text-base outline-none focus:border-blue-400 focus:bg-white dark:border-white/10 dark:bg-slate-800"
            />
            <button type="submit" disabled={busy} aria-label="Send" className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-gradient text-white shadow-lg shadow-blue-500/30 transition hover:scale-105 active:scale-95 disabled:opacity-50">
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
        className="fixed bottom-24 right-4 z-[80] flex size-14 items-center justify-center rounded-full bg-brand-gradient text-white shadow-xl shadow-blue-500/40 ring-4 ring-blue-400/20 transition hover:scale-105 active:scale-95 sm:bottom-5 sm:right-5"
      >
        {open ? <X className="size-7" /> : <Bot className="size-7" />}
        <span className="absolute right-0.5 top-0.5 size-3.5 rounded-full border-2 border-white bg-emerald-400" />
      </button>
    </>
  );
}
