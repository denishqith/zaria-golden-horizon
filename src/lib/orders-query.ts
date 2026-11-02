import { queryOptions } from "@tanstack/react-query";
import { getMyOrders } from "@/lib/smm.functions";

export const myOrdersOptions = () => queryOptions({
  queryKey: ["orders", "mine"],
  queryFn: () => getMyOrders(),
  staleTime: 0,
});

export function orderStats(orders: { status: string }[]) {
  return { total: orders.length, active: orders.filter(o => ["Pending", "In progress"].includes(o.status)).length };
}