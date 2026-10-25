import { createOpenAI } from "@ai-sdk/openai";
import { streamText } from "ai";

export type CatalogItem = { id: string; api_service_id: number; name: string; category: string; selling_rate: number; min_order: number; max_order: number };

export async function recommendFromCatalog(goal: string, catalog: CatalogItem[]) {
  const apiKey = process.env["LOVABLE_API_KEY"];
  if (!apiKey) throw new Error("AI is not configured");
  let runId: string | undefined;
  const provider = createOpenAI({
    baseURL: "https://ai.gateway.lovable.dev/v1",
    apiKey,
    headers: { "Lovable-API-Key": apiKey, "X-Lovable-AIG-SDK": "vercel-ai-sdk" },
    fetch: async (input, init) => {
      const h = new Headers(init?.headers);
      if (runId) h.set("X-Lovable-AIG-Run-ID", runId);
      const res = await fetch(input, { ...init, headers: h });
      runId ??= res.headers.get("X-Lovable-AIG-Run-ID") ?? undefined;
      return res;
    },
  });

  const lines = catalog.map((s) => `${s.api_service_id}|${s.name}|${s.category}|${s.selling_rate} Ks/1k|${s.min_order}-${s.max_order}`).join("\n");
  const system = `You are Zaria's social media growth advisor for customers in Myanmar. Recommend 3 to 5 services ONLY from the catalog below (format: id|name|category|price per 1000|min-max). Consider platform, goal, budget and quality. Reply in the same language as the customer (Burmese or English).
Return ONLY JSON: {"summary": string, "picks": [{"id": number, "reason": string, "suggested_quantity": number}]}. suggested_quantity must be within min-max.

CATALOG:
${lines}`;

  const result = streamText({
    model: provider.responses("openai/gpt-6-astra") as unknown as Parameters<typeof streamText>[0]["model"],
    messages: [
      { role: "system", content: system },
      { role: "user", content: goal },
    ],
    maxRetries: 0,
    providerOptions: {
      openai: {
        store: false,
        forceReasoning: true,
        reasoningEffort: "low",
        include: ["reasoning.encrypted_content"],
      },
    },
  });
  const text = await result.text;
  const json = text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1);
  const parsed = JSON.parse(json) as { summary: string; picks: { id: number; reason: string; suggested_quantity: number }[] };
  return parsed;
}
