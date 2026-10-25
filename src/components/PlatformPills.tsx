import { cn } from "@/lib/utils";
import type { Platform } from "@/lib/pricing";

export function PlatformPills({ value, onChange, options }: { value: Platform; onChange: (p: Platform) => void; options: readonly Platform[] }) {
  return (
    <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
      {options.map((p) => (
        <button
          key={p}
          type="button"
          onClick={() => onChange(p)}
          className={cn(
            "shrink-0 rounded-full border px-4 py-1.5 text-sm transition-colors",
            value === p ? "border-transparent bg-brand-gradient text-primary-foreground shadow-md shadow-primary/25" : "glass text-muted-foreground hover:text-foreground",
          )}
        >
          {p}
        </button>
      ))}
    </div>
  );
}
