import { Link, useRouterState } from "@tanstack/react-router";
import { LayoutGrid, ListOrdered, Plus, Wallet, Menu } from "lucide-react";

const ITEMS = [
  { to: "/", label: "Services", icon: LayoutGrid },
  { to: "/orders", label: "Orders", icon: ListOrdered },
  { to: "/add-funds", label: "Add Funds", icon: Wallet },
  { to: "/dashboard", label: "Menu", icon: Menu },
] as const;

export function MobileBottomNav() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const left = ITEMS.slice(0, 2);
  const right = ITEMS.slice(2);

  const renderItem = (item: (typeof ITEMS)[number]) => {
    const active = pathname === item.to;
    const Icon = item.icon;
    return (
      <Link
        key={item.to}
        to={item.to}
        aria-label={item.label}
        className={`flex flex-1 flex-col items-center gap-0.5 rounded-2xl py-1.5 whitespace-nowrap text-[10px] font-semibold transition active:scale-95 ${
          active ? "text-blue-600 dark:text-blue-400" : "text-slate-500 dark:text-slate-400"
        }`}
      >
        <Icon className="size-5" />
        {item.label}
      </Link>
    );
  };

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-3 bottom-3 z-50 flex items-end rounded-[1.75rem] border border-white/70 bg-white/90 px-2 pb-2 pt-1.5 shadow-2xl shadow-blue-900/15 backdrop-blur-xl sm:hidden dark:border-white/10 dark:bg-slate-900/90"
    >
      {left.map(renderItem)}
      <Link
        to="/new-order"
        aria-label="New order"
        className="mx-1 flex flex-col items-center gap-0.5 whitespace-nowrap text-[10px] font-bold text-blue-600 transition active:scale-95 dark:text-blue-400"
      >
        <span className="-mt-7 flex size-12 items-center justify-center rounded-2xl bg-brand-gradient text-white shadow-lg shadow-blue-500/40 ring-4 ring-white dark:ring-slate-900">
          <Plus className="size-6" />
        </span>
        Order
      </Link>
      {right.map(renderItem)}
    </nav>
  );
}
