import { cn } from "@/lib/utils";

const tone: Record<string, string> = {
  Completed: "text-success border-success/30 bg-success/10",
  Approved: "text-success border-success/30 bg-success/10",
  "In progress": "text-primary border-primary/30 bg-primary/10",
  Pending: "text-warning border-warning/40 bg-warning/10",
  Partial: "text-accent border-accent/30 bg-accent/10",
  Canceled: "text-destructive border-destructive/30 bg-destructive/10",
  Rejected: "text-destructive border-destructive/30 bg-destructive/10",
  Refunded: "text-success border-success/30 bg-success/10",
  "Needs review": "text-destructive border-destructive/30 bg-destructive/10",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span className={cn("inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium", tone[status] ?? tone["Pending"])}>
      {status}
    </span>
  );
}

export function StatusLegend(){const items:[string,string][]=[["Pending","စောင့်နေဆဲ"],["In progress","လုပ်နေဆဲ"],["Partial","တစ်စိတ်တစ်ပိုင်း ပြီးပြီ"],["Completed","ပြီးပြီ"],["Canceled","ပယ်ဖျက်ပြီး"]];return <section aria-label="Order status guide" className="hairline-card mb-6 flex flex-wrap gap-2 p-4">{items.map(([s,d])=><span key={s} className="inline-flex items-center gap-2 text-xs"><StatusBadge status={s}/>{d}</span>)}</section>}
