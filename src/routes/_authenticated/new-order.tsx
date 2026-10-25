import { createFileRoute } from "@tanstack/react-router";
import { useProfile, useSession } from "@/hooks/use-auth";
import { NewOrderForm } from "@/components/NewOrderForm";

export const Route = createFileRoute("/_authenticated/new-order")({
  head: () => ({
    meta: [
      { title: "New order — Zaria" },
      { name: "description", content: "Order followers, likes and views on Zaria." },
      { property: "og:title", content: "New order — Zaria" },
      { property: "og:description", content: "Order followers, likes and views on Zaria." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  const { user } = useSession();
  const { data } = useProfile(user?.id);
  return (
    <main className="mx-auto max-w-3xl px-5 py-10">
      <p className="eyebrow">Order</p>
      <h1 className="mt-2 text-4xl md:text-5xl">Place a new order</h1>
      <div className="mt-8"><NewOrderForm balance={Number(data?.profile?.balance ?? 0)} /></div>
    </main>
  );
}
