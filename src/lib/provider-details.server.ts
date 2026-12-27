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
  const unavailableDescriptions = ids.filter((id) => !details.has(id)).length;
  return { details, unavailableDescriptions };
}