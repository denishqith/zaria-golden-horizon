import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/refund")({
  head: () => ({ meta: [{ title: "Refund — Zaria" }, { name: "description", content: "How order failures and reviews are handled." }, { property: "og:title", content: "Refund — Zaria" }, { property: "og:description", content: "How order failures and reviews are handled." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Policy,
});
function Policy() {
  return <main className="mx-auto max-w-3xl px-5 py-10">
    <p className="eyebrow">Zaria</p><h1 className="mt-2 text-4xl">Refund</h1>
      <section className="hairline-card mt-6 p-6"><h2 className="text-2xl">Rejected orders</h2><p className="mt-3 text-sm leading-relaxed text-muted-foreground">When the provider explicitly rejects an order after the wallet charge is reserved, the app returns that charge to the wallet and marks the order Refunded. The same order is not refunded twice.</p></section>
      <section className="hairline-card mt-6 p-6"><h2 className="text-2xl">Unclear responses</h2><p className="mt-3 text-sm leading-relaxed text-muted-foreground">If a connection fails or the provider response is unclear, the order is marked Needs review. An automatic refund is not promised because the provider may already have accepted the order. Contact support before placing it again.</p></section>
      <section className="hairline-card mt-6 p-6"><h2 className="text-2xl">Other requests</h2><p className="mt-3 text-sm leading-relaxed text-muted-foreground">For partial delivery, cancellation, payment mistakes or another refund question, contact @zariasocialboost with your order or transaction details. A canceled status alone does not mean money has been returned. Refill and cancellation availability depend on the service; no universal refund period or cash-withdrawal promise is made.</p></section>
    <a className="mt-6 inline-flex text-sm text-primary underline" href="https://t.me/zariasocialboost" target="_blank" rel="noreferrer">Contact Support · @zariasocialboost</a>
  </main>;
}
