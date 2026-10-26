import { z } from "zod";

export const ORDER_STATUSES = ["Pending", "In progress", "Completed", "Partial", "Canceled"] as const;
export const SERVICE_PLATFORMS = ["TikTok", "Facebook", "Instagram", "YouTube", "Telegram"] as const;
export const serviceInput = z.object({
  id: z.string().uuid().optional(), name: z.string().trim().min(1).max(500),
  platform: z.enum(SERVICE_PLATFORMS), category: z.string().trim().min(1).max(300),
  selling_rate: z.number().finite().positive(), min_order: z.number().int().positive(),
  max_order: z.number().int().positive(), description: z.string().max(10000), is_active: z.boolean(),
  api_service_id: z.number().int().positive().optional(),
}).refine(d => d.max_order >= d.min_order, { message: "Maximum must be at least the minimum", path: ["max_order"] });
export const walletInput = z.object({ userId: z.string().uuid(), delta: z.number().finite().refine(n => n !== 0, "Enter a nonzero amount"), note: z.string().trim().max(1000).default("") });
export const orderStatusInput = z.object({ id: z.string().uuid(), status: z.enum(ORDER_STATUSES) });
export function firstSignupIsAdmin(existingProfiles: number) { return existingProfiles === 0; }