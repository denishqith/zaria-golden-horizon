import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/privacy")({
  head: () => ({ meta: [{ title: "Privacy — Zaria" }, { name: "description", content: "Information used by the Zaria app." }, { property: "og:title", content: "Privacy — Zaria" }, { property: "og:description", content: "Information used by the Zaria app." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Policy,
});
function Policy() {
  return <main className="mx-auto max-w-3xl px-5 py-10">
    <p className="eyebrow">Zaria</p><h1 className="mt-2 text-4xl">Privacy</h1>
      <section className="hairline-card mt-6 p-6"><h2 className="text-2xl">Information saved</h2><p className="mt-3 text-sm leading-relaxed text-muted-foreground">Zaria saves account information, wallet balances, service orders and target links, and top-up amounts, payment methods and transaction digits. Uploaded receipt screenshots are stored when you provide them.</p></section>
      <section className="hairline-card mt-6 p-6"><h2 className="text-2xl">How it is used</h2><p className="mt-3 text-sm leading-relaxed text-muted-foreground">This information is used to provide your account, process orders, review payments and help with support. Administrators can review customers, orders and payments. The service provider receives the service ID, target link and quantity needed to fulfil an order.</p></section>
      <section className="hairline-card mt-6 p-6"><h2 className="text-2xl">Questions</h2><p className="mt-3 text-sm leading-relaxed text-muted-foreground">Contact @zariasocialboost on Telegram for questions about your account or information. Avoid uploading unrelated personal information in receipts. This page does not claim a certification, guaranteed deletion deadline or legal compliance status.</p></section>
    <a className="mt-6 inline-flex text-sm text-primary underline" href="https://t.me/zariasocialboost" target="_blank" rel="noreferrer">Contact Support · @zariasocialboost</a>
  </main>;
}
