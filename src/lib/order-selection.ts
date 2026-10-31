import { z } from "zod";

export const orderSelectionSearchSchema = z.object({
  serviceId: z.string().uuid().optional().catch(undefined),
  quantity: z.coerce.number().int().positive().optional().catch(undefined),
});

export type OrderService = {
  id: string;
  api_service_id: number;
  name: string;
  category: string;
  selling_rate: number;
  min_order: number;
  max_order: number;
  description?: string | null;
  average_time?: string | null;
};

export function resolveOrderSelection(services: OrderService[], serviceId?: string, quantity?: number) {
  const service = services.find((item) => item.id === serviceId);
  if (!service) return { service: undefined, quantity: "" };
  const requested = quantity !== undefined && Number.isFinite(quantity) ? Math.trunc(quantity) : service.min_order;
  return {
    service,
    quantity: String(Math.min(service.max_order, Math.max(service.min_order, requested))),
  };
}