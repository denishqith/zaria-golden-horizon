import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/terms")({
  head: () => ({ meta: [{ title: "Terms — Zaria" }, { name: "description", content: "Using Zaria services." }, { property: "og:title", content: "Terms — Zaria" }, { property: "og:description", content: "Using Zaria services." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Policy,
});
function Policy() {
  return <main className="mx-auto max-w-3xl px-5 py-10">
    <p className="eyebrow">Zaria</p><h1 className="mt-2 text-4xl">Terms</h1>
      <section className="hairline-card mt-6 p-6"><h2 className="text-2xl">Ordering</h2><p className="mt-3 text-sm leading-relaxed text-muted-foreground">Choose an available service and check its description, quantity limits and displayed charge before placing an order. Provide the correct target link. Delivery times depend on the service; no universal start time or growth result is guaranteed.</p></section>
      <section className="hairline-card mt-6 p-6"><h2 className="text-2xl">Wallet and payments</h2><p className="mt-3 text-sm leading-relaxed text-muted-foreground">Send payment only to the accounts displayed on Add funds. The minimum top-up is 1,000 Ks. Requests require review before credit is added. Do not submit the same transaction again while it is pending.</p></section>
      <section className="hairline-card mt-6 p-6"><h2 className="text-2xl">Support</h2><p className="mt-3 text-sm leading-relaxed text-muted-foreground">For account, payment or order questions, contact @zariasocialboost on Telegram. Never send your password or a payment PIN to support.</p></section>
    <a className="mt-6 inline-flex text-sm text-primary underline" href="https://t.me/zariasocialboost" target="_blank" rel="noreferrer">Contact Support · @zariasocialboost</a>
  </main>;
}
