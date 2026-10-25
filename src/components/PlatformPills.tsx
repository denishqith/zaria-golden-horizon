import { cn } from "@/lib/utils";
import type { Platform } from "@/lib/pricing";
import { Button } from "@/components/ui/button";
import { PlatformLogo } from "@/components/PlatformLogo";

export function PlatformPills({ value, onChange, options }: { value: Platform; onChange: (p: Platform) => void; options: readonly Platform[] }) {
  return (
    <div aria-label="Social platforms" className="grid w-full min-w-0 grid-cols-3 gap-2 sm:grid-cols-6">
      {options.map((p) => (
        <Button
          key={p}
          type="button"
          variant="ghost"
          aria-pressed={value === p}
          onClick={() => onChange(p)}
          className={cn(
            "platform-choice relative h-24 min-w-0 flex-col gap-2 rounded-lg border px-1 py-3 text-xs [&_svg]:size-5",
            value === p ? "platform-choice-active border-primary/50 bg-card text-foreground" : "border-border/60 bg-card/60 text-muted-foreground hover:bg-card hover:text-foreground",
          )}
        >
          <PlatformLogo platform={p} />
          <span>{p === "All" ? "All apps" : p}</span>
          {value === p && <span className="absolute right-2 top-2 size-1.5 rounded-full bg-primary" />}
        </Button>
      ))}
    </div>
  );
}
