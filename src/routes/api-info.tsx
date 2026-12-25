import { createFileRoute } from "@tanstack/react-router";
export const Route = createFileRoute("/api-info")({
  head: () => ({ meta: [{ title: "API / Reseller — Zaria" }, { name: "description", content: "Zaria reseller and API information." }] }),
  component: Page,
});
function Page() {
  return <main className="mx-auto max-w-3xl px-5 py-10">
    <p className="eyebrow leading-[1.9]">Reseller</p>
    <h1 className="mt-2 text-4xl leading-[1.3]">API / Reseller အချက်အလက်</h1>
    <section className="hairline-card mt-6 p-6">
      <h2 className="text-2xl leading-[1.5]">လက်ရှိ အခြေအနေ</h2>
      <p className="mt-3 text-sm leading-[1.9] text-muted-foreground">Zaria API ကို reseller တွေအတွက် ပြင်ဆင်နေပါတယ်။ လက်ရှိမှာ website ကနေ Service ID ရှာပြီး order တင်နိုင်ပါတယ်။ API access လိုချင်ရင် support ကို ဆက်သွယ်ပါ။</p>
      <a className="mt-4 inline-flex text-sm font-semibold text-primary underline" href="https://t.me/zariasocialboost" target="_blank" rel="noreferrer">API access တောင်းရန် · @zariasocialboost</a>
    </section>
    <section className="hairline-card mt-6 p-6">
      <h2 className="text-2xl leading-[1.5]">Support ticket</h2>
      <p className="mt-3 text-sm leading-[1.9] text-muted-foreground">Order ပြဿနာရှိရင် Order ID၊ Service ID နဲ့ screenshot ပို့ပြီး support ကို ဆက်သွယ်ပါ။</p>
      <a className="mt-4 inline-flex text-sm font-semibold text-primary underline" href="https://t.me/zariasocialboost" target="_blank" rel="noreferrer">Support · @zariasocialboost</a>
    </section>
  </main>;
}
