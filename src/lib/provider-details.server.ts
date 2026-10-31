import { load } from "cheerio/slim";

const PROVIDER = "https://socialboostmm.com";

function plainText(value: string) {
  const $ = load(value.replace(/\r\n/g, "\n").replace(/\n/g, "<br>"));
  $("script, style").remove();
  $("br").replaceWith("\n");
  $("p, div, li").append("\n");
  return $.root().text().replace(/\n{3,}/g, "\n\n").trim();
}

export async function fetchProviderDetails(ids: number[]) {
  const response = await fetch(`${PROVIDER}/services`, { signal: AbortSignal.timeout(30000) });
  if (!response.ok) throw new Error("Provider service details are unavailable");
  const $ = load(await response.text());
  const details = new Map<number, { description: string | null; average_time: string | null }>();
  $("tr").each((_, row) => {
    const id = Number($(row).find("[data-filter-table-service-id]").text().trim());
    if (!Number.isSafeInteger(id) || id <= 0) return;
    const time = $(row).find('[data-label="Average time"]').text().trim();
    details.set(id, { description: null, average_time: time && time !== "-" ? time : null });
  });
  if (!details.size) throw new Error("Provider service details could not be read");
  let next = 0;
  let unavailableDescriptions = 0;
  await Promise.all(Array.from({ length: 6 }, async () => {
    while (next < ids.length) {
      const id = ids[next++];
      if (id === undefined) continue;
      try {
        const res = await fetch(`${PROVIDER}/services/get-service-description/${id}`, {
          headers: { "X-Requested-With": "XMLHttpRequest", Referer: `${PROVIDER}/services` },
          signal: AbortSignal.timeout(15000),
        });
        if (!res.ok) throw new Error("Description unavailable");
        const data: unknown = await res.json();
        if (!data || typeof data !== "object" || !("description" in data) || (data.description !== null && typeof data.description !== "string")) throw new Error("Description unavailable");
        const current = details.get(id) ?? { description: null, average_time: null };
        details.set(id, { ...current, description: typeof data.description === "string" ? plainText(data.description) || null : null });
      } catch {
        unavailableDescriptions++;
      }
    }
  }));
  return { details, unavailableDescriptions };
}