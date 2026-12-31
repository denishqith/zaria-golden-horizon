import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useProfile, useSession } from "@/hooks/use-auth";
import { formatKs } from "@/lib/pricing";
import { NewOrderForm } from "@/components/NewOrderForm";
import { CountUp } from "@/components/CountUp";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — Zaria" },
      { name: "description", content: "Your Zaria wallet, orders and new order form." },
      { property: "og:title", content: "Dashboard — Zaria" },
      { property: "og:description", content: "Your Zaria wallet and orders." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const { user } = useSession();
  const { data } = useProfile(user?.id);
  const { data: stats } = useQuery({
    queryKey: ["order-stats", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const [all, active] = await Promise.all([
        supabase.from("orders").select("id", { count: "exact", head: true }).eq("user_id", user!.id),
        supabase.from("orders").select("id", { count: "exact", head: true }).eq("user_id", user!.id).in("status", ["Pending", "In progress"]),
      ]);
      if (all.error) throw all.error;
      if (active.error) throw active.error;
      return { total: all.count ?? 0, active: active.count ?? 0 };
    },
  });
  const balance = data?.profile ? Number(data.profile.balance) : undefined;

  return (
    <main className="hero-grid-bg mx-auto max-w-6xl px-5 py-10">
      <p className="eyebrow">Dashboard</p>
      <h1 className="mt-2 text-3xl font-extrabold leading-[1.25] tracking-tight sm:text-5xl">Hello, {data?.profile?.full_name?.split(" ")[0] || "friend"}.</h1>
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <Stat label="Wallet balance" value={balance === undefined ? "Loading…" : formatKs(balance)} action={<Link to="/add-funds" className="text-sm font-bold text-blue-600 hover:underline dark:text-blue-400">Add funds →</Link>} />
        <Stat label="Total orders" value={stats ? String(stats.total) : "Loading…"} />
        <Stat label="Active orders" value={stats ? String(stats.active) : "Loading…"} />
      </div>
      <section className="mt-12">
        <h2 className="text-2xl font-extrabold leading-[1.5] tracking-tight md:text-3xl">New order</h2>
        <div className="mt-6"><NewOrderForm balance={balance} /></div>
      </section>
    </main>
  );
}

function Stat({ label, value, action }: { label: string; value: string; action?: React.ReactNode }) {
  return (
    <div className="hairline-card rounded-3xl p-6">
      <p className="eyebrow">{label}</p>
      <p className="num mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl"><CountUp text={value} /></p>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
