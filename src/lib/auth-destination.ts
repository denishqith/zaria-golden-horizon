import { orderSelectionSearchSchema } from "@/lib/order-selection";

export function authDestination(search: Record<string, unknown>) {
  const selection = orderSelectionSearchSchema.parse(search);
  if (search["topup"] === true) return { to: "/add-funds" as const };
  return search["redirect"] === "new-order"
    ? { to: "/new-order" as const, search: selection }
    : { to: "/dashboard" as const };
}