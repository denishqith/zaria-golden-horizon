import { buildDescription, sellingRate } from "@/lib/pricing";
import { canonicalCategory } from "@/lib/service-display";

export type ProviderService = {
  service: string | number;
  name?: string;
  category?: string;
  rate?: string | number;
  min?: string | number;
  max?: string | number;
  type?: unknown;
  refill?: unknown;
  cancel?: unknown;
  dripfeed?: unknown;
  description?: unknown;
  desc?: unknown;
  average_time?: unknown;
  avg_time?: unknown;
};

export function isDeletedProviderService(service: Pick<ProviderService, "name" | "category">) {
  return /deleted/i.test(`${service.category ?? ""} ${service.name ?? ""}`);
}

export function isPurchasableService(service: { name?: string; category?: string; is_active?: boolean; deleted_at?: string | null }) {
  return service.is_active === true && !service.deleted_at && !isDeletedProviderService(service);
}

export function providerServiceRow(service: ProviderService, updatedAt: string) {
  const time = service.average_time ?? service.avg_time;
  return {
    api_service_id: Number(service.service),
    name: String(service.name ?? "Service"),
    category: canonicalCategory(String(service.category ?? "Other")),
    original_rate: Number(service.rate ?? 0),
    selling_rate: sellingRate(service.rate ?? 0),
    min_order: Number(service.min ?? 1),
    max_order: Number(service.max ?? 1000000),
    description: buildDescription(service),
    average_time: typeof time === "string" && time.trim() ? time.trim() : null,
    is_active: !isDeletedProviderService(service),
    deleted_at: null,
    updated_at: updatedAt,
  };
}