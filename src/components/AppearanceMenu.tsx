import { useEffect, useRef, useState } from "react";
import { Check, Moon, Settings2, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

export const APPEARANCE_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("zaria-theme");if(t==="dark"||(!t&&window.matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark");var f=localStorage.getItem("zaria-font");if(f)document.documentElement.dataset.font=f;var s=localStorage.getItem("zaria-font-size");if(s)document.documentElement.style.fontSize=s==="small"?"15px":s==="large"?"18px":"16px";}catch(e){}})();`;

const FONTS = [
  { id: "system", label: "Default", family: '"Plus Jakarta Sans","Noto Sans Myanmar",system-ui,sans-serif' },
  { id: "serif", label: "Serif", family: '"Playfair Display","Noto Sans Myanmar",Georgia,serif' },
  { id: "rounded", label: "Rounded", family: 'ui-rounded,"SF Pro Rounded","Noto Sans Myanmar",system-ui,sans-serif' },
  { id: "mono", label: "Mono", family: '"JetBrains Mono","Noto Sans Myanmar",ui-monospace,monospace' },
  { id: "elegant", label: "Elegant", family: '"Cormorant Garamond","Noto Sans Myanmar",Georgia,serif' },
] as const;

const SIZES = [
  { id: "small", label: "A-", px: "15px" },
  { id: "normal", label: "A", px: "16px" },
  { id: "large", label: "A+", px: "18px" },
] as const;

type FontId = (typeof FONTS)[number]["id"];
type SizeId = (typeof SIZES)[number]["id"];

export function AppearanceMenu() {
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const [font, setFont] = useState<FontId>("system");
  const [size, setSize] = useState<SizeId>("normal");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    setDark(root.classList.contains("dark"));
    const f = root.dataset.font as FontId | undefined;
    if (f && FONTS.some((x) => x.id === f)) setFont(f);
    const s = localStorage.getItem("zaria-font-size") as SizeId | null;
    if (s && SIZES.some((x) => x.id === s)) setSize(s);
  }, []);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  function toggleTheme() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("zaria-theme", next ? "dark" : "light");
  }

  function pickFont(id: FontId) {
    setFont(id);
    document.documentElement.dataset.font = id;
    localStorage.setItem("zaria-font", id);
  }

  function pickSize(id: SizeId, px: string) {
    setSize(id);
    document.documentElement.style.fontSize = px;
    localStorage.setItem("zaria-font-size", id);
  }

  const chip = (active: boolean) =>
    cn(
      "flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm transition-colors",
      active ? "border-primary bg-secondary font-semibold" : "border-border hover:bg-muted",
    );

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-label="Appearance settings"
        aria-expanded={open}
        className="flex size-9 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:text-foreground"
      >
        <Settings2 className="size-4" />
      </button>
      {open && (
        <div className="glass absolute right-0 top-11 z-50 w-64 rounded-2xl p-4 shadow-xl">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold">{dark ? "Dark mode" : "Light mode"}</span>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
              className="flex size-9 items-center justify-center rounded-full bg-brand-gradient text-primary-foreground"
            >
              {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </button>
          </div>

          <p className="eyebrow mt-4">Font style</p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {FONTS.map((f) => (
              <button key={f.id} type="button" onClick={() => pickFont(f.id)} className={chip(font === f.id)} style={{ fontFamily: f.family }}>
                {f.label}
                {font === f.id && <Check className="size-3.5 shrink-0" />}
              </button>
            ))}
          </div>

          <p className="eyebrow mt-4">Text size</p>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {SIZES.map((s) => (
              <button key={s.id} type="button" onClick={() => pickSize(s.id, s.px)} className={cn(chip(size === s.id), "justify-center")} aria-label={`Text size ${s.id}`}>
                {s.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
