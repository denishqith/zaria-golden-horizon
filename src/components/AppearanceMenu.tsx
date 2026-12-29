import { useEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { Check, Minus, Moon, Plus, RotateCcw, Settings, Sun, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { getLang, setLanguage } from "@/lib/language";

export const APPEARANCE_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("zaria-theme");if(t==="dark"||(!t&&window.matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark");var f=localStorage.getItem("zaria-font");if(f)document.documentElement.dataset.font=f;var p=parseInt(localStorage.getItem("zaria-font-scale")||"",10);if(!(p>=80&&p<=120)){var s=localStorage.getItem("zaria-font-size");p=s==="small"?95:s==="large"?110:100;}document.documentElement.style.fontSize=(16*p/100)+"px";}catch(e){}})();`;

const FONTS = [
  { id: "system", label: "Default", family: '"Plus Jakarta Sans","Noto Sans Myanmar",system-ui,sans-serif' },
  { id: "serif", label: "Serif", family: '"Playfair Display","Noto Sans Myanmar",Georgia,serif' },
  { id: "rounded", label: "Rounded", family: 'ui-rounded,"SF Pro Rounded","Noto Sans Myanmar",system-ui,sans-serif' },
  { id: "mono", label: "Mono", family: '"JetBrains Mono","Noto Sans Myanmar",ui-monospace,monospace' },
  { id: "elegant", label: "Elegant", family: '"Cormorant Garamond","Noto Sans Myanmar",Georgia,serif' },
] as const;

type FontId = (typeof FONTS)[number]["id"];

const MIN_SCALE = 80;
const MAX_SCALE = 120;
const STEP = 5;

const clampScale = (p: number) => Math.min(MAX_SCALE, Math.max(MIN_SCALE, Math.round(p / STEP) * STEP));

export function AppearanceMenu() {
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const [font, setFont] = useState<FontId>("system");
  const [scale, setScale] = useState(100);
  const ref = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [panelPos, setPanelPos] = useState<{ top: number; right: number }>({ top: 76, right: 12 });

  useEffect(() => {
    const root = document.documentElement;
    setDark(root.classList.contains("dark"));
    const f = root.dataset.font as FontId | undefined;
    if (f && FONTS.some((x) => x.id === f)) setFont(f);
    const saved = parseInt(localStorage.getItem("zaria-font-scale") || "", 10);
    if (saved >= MIN_SCALE && saved <= MAX_SCALE) {
      setScale(clampScale(saved));
    } else {
      const old = localStorage.getItem("zaria-font-size");
      setScale(old === "small" ? 95 : old === "large" ? 110 : 100);
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    const reposition = () => {
      const r = buttonRef.current?.getBoundingClientRect();
      if (r) setPanelPos({ top: r.bottom + 8, right: Math.max(12, window.innerWidth - r.right) });
    };
    reposition();
    window.addEventListener("resize", reposition);
    window.addEventListener("orientationchange", reposition);
    return () => {
      window.removeEventListener("resize", reposition);
      window.removeEventListener("orientationchange", reposition);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      const t = e.target as Node;
      if (!ref.current?.contains(t) && !panelRef.current?.contains(t)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  function pickTheme(nextDark: boolean) {
    setDark(nextDark);
    document.documentElement.classList.toggle("dark", nextDark);
    localStorage.setItem("zaria-theme", nextDark ? "dark" : "light");
  }

  function pickFont(id: FontId) {
    setFont(id);
    document.documentElement.dataset.font = id;
    localStorage.setItem("zaria-font", id);
  }

  function pickScale(p: number) {
    const next = clampScale(p);
    setScale(next);
    document.documentElement.style.fontSize = `${(16 * next) / 100}px`;
    localStorage.setItem("zaria-font-scale", String(next));
  }

  const fill = ((scale - MIN_SCALE) / (MAX_SCALE - MIN_SCALE)) * 100;

  const themeCard = (active: boolean) =>
    cn(
      "flex items-center justify-center gap-2.5 rounded-xl border px-3 py-3 text-sm transition-colors",
      active
        ? "border-primary bg-secondary font-semibold text-primary shadow-sm ring-1 ring-primary/30"
        : "border-border bg-background/60 text-muted-foreground hover:text-foreground",
    );

  return (
    <div ref={ref} className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => {
          const r = buttonRef.current?.getBoundingClientRect();
          if (r) setPanelPos({ top: r.bottom + 8, right: Math.max(12, window.innerWidth - r.right) });
          setOpen(!open);
        }}
        aria-label="ဆက်တင်များ"
        aria-expanded={open}
        className={cn(
          "relative z-[80] flex size-10 touch-manipulation items-center justify-center rounded-xl border transition-colors",
          open
            ? "border-primary bg-secondary text-primary"
            : "border-border bg-card/60 text-muted-foreground hover:text-primary",
        )}
      >
        <Settings className="size-5" />
      </button>

      {open && createPortal(
        <div ref={panelRef} role="dialog" aria-label="ဆက်တင်များ" style={{ top: panelPos.top, "--panel-right": `${panelPos.right}px` } as CSSProperties} className="glass fixed left-3 right-3 z-[90] max-h-[calc(100dvh-7rem)] w-auto max-w-none overflow-x-hidden overflow-y-auto overscroll-contain rounded-3xl p-4 pb-6 shadow-xl [-webkit-overflow-scrolling:touch] sm:left-auto sm:right-[var(--panel-right)] sm:max-h-[calc(100dvh-6rem)] sm:w-[min(22rem,calc(100vw-1.5rem))] sm:p-5">
          <div className="sticky -top-4 z-10 -mx-1 flex items-center justify-between gap-3 px-1 pb-1 pt-1 backdrop-blur sm:-top-5">
            <h2 className="text-base font-bold leading-[1.7]">ဆက်တင်များ</h2>
            <button type="button" onClick={() => setOpen(false)} aria-label="ဆက်တင်ပိတ်ရန်" className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-background/70 text-muted-foreground transition-colors hover:text-foreground">
              <X className="size-4.5" />
            </button>
          </div>

          {/* Theme */}
          <section className="mt-3 rounded-2xl border border-border bg-muted/40 p-3.5">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-medium leading-[1.7] text-muted-foreground">မျက်နှာပြင်အရောင်</p>
              <p className="text-sm font-semibold leading-[1.7] text-primary">{dark ? "အမှောင်" : "အလင်း"}</p>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <button type="button" onClick={() => pickTheme(false)} aria-pressed={!dark} className={themeCard(!dark)}>
                <span className="flex size-8 items-center justify-center rounded-lg bg-secondary">
                  <Sun className="size-4.5 text-amber-500" />
                </span>
                <span className="leading-[1.7]">အလင်း</span>
              </button>
              <button type="button" onClick={() => pickTheme(true)} aria-pressed={dark} className={themeCard(dark)}>
                <span className="flex size-8 items-center justify-center rounded-lg bg-secondary">
                  <Moon className="size-4.5 text-primary" />
                </span>
                <span className="leading-[1.7]">အမှောင်</span>
              </button>
            </div>
          </section>

          {/* Text size */}
          <section className="mt-3 rounded-2xl border border-border bg-muted/40 p-3.5">
            <div className="flex items-center gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-sm font-semibold text-primary">
                Aa
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold leading-[1.7]">စာနှင့် မျက်နှာပြင်အရွယ်</p>
                <p className="text-xs leading-[1.7] text-muted-foreground">သင့်အတွက် ဖတ်ရလွယ်အောင် ချိန်ပါ</p>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => pickScale(scale - STEP)}
                disabled={scale <= MIN_SCALE}
                aria-label="စာလုံး သေးအောင်"
                className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-border bg-background/60 transition-colors hover:text-primary disabled:opacity-40"
              >
                <Minus className="size-5" />
              </button>
              <div className="text-center">
                <p className="text-3xl font-bold tabular-nums leading-none">{scale}%</p>
                <p className="mt-1.5 text-xs leading-[1.7] text-muted-foreground">
                  {scale === 100 ? "ပုံမှန်အရွယ်" : scale < 100 ? "သေးသောအရွယ်" : "ကြီးသောအရွယ်"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => pickScale(scale + STEP)}
                disabled={scale >= MAX_SCALE}
                aria-label="စာလုံး ကြီးအောင်"
                className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-gradient text-primary-foreground shadow-sm transition-opacity disabled:opacity-40"
              >
                <Plus className="size-5" />
              </button>
            </div>

            <input
              type="range"
              min={MIN_SCALE}
              max={MAX_SCALE}
              step={STEP}
              value={scale}
              onChange={(e) => pickScale(Number(e.target.value))}
              aria-label="စာလုံးအရွယ် ရာခိုင်နှုန်း"
              className="zaria-range mt-4 w-full"
              style={{
                background: `linear-gradient(to right, var(--primary) ${fill}%, var(--muted) ${fill}%)`,
              }}
            />
            <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
              <span className="leading-[1.7]">သေး</span>
              <button
                type="button"
                onClick={() => pickScale(100)}
                disabled={scale === 100}
                className="flex items-center gap-1 leading-[1.7] transition-colors hover:text-primary disabled:opacity-50"
              >
                <RotateCcw className="size-3.5" />
                မူလ 100%
              </button>
              <span className="leading-[1.7]">ကြီး</span>
            </div>
          </section>

          {/* Font style */}
          <section className="mt-3 rounded-2xl border border-border bg-muted/40 p-3.5">
            <p className="text-sm font-medium leading-[1.7] text-muted-foreground">ဖောင့်ပုံစံ</p>
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              {FONTS.map((f, i) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => pickFont(f.id)}
                  aria-pressed={font === f.id}
                  style={{ fontFamily: f.family }}
                  className={cn(
                    "flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-sm transition-colors",
                    i === FONTS.length - 1 && "col-span-2",
                    font === f.id
                      ? "border-primary bg-secondary font-semibold text-primary ring-1 ring-primary/30"
                      : "border-border bg-background/60 text-muted-foreground hover:text-foreground",
                  )}
                >
                  <span>
                    <span className="mr-2 font-semibold">Aa</span>
                    {f.label}
                  </span>
                  {font === f.id && <Check className="size-4 shrink-0" />}
                </button>
              ))}
            </div>
          </section>

          {/* Language */}
          <div className="mt-4 border-t border-border px-1 pt-3.5">
            <span className="text-sm leading-[1.7] text-muted-foreground">ဘာသာစကား / Language</span>
            <div className="mt-2.5 grid grid-cols-2 gap-2.5">
              <button type="button" onClick={() => setLanguage("my")} aria-pressed={getLang() === "my"} className={cn("flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-sm", getLang() === "my" ? "border-primary bg-secondary font-semibold text-primary ring-1 ring-primary/30" : "border-border bg-background/60 text-muted-foreground")}><span>🇲🇲 မြန်မာ</span>{getLang() === "my" && <Check className="size-4 shrink-0" />}</button>
              <button type="button" onClick={() => setLanguage("en")} aria-pressed={getLang() === "en"} className={cn("flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-sm", getLang() === "en" ? "border-primary bg-secondary font-semibold text-primary ring-1 ring-primary/30" : "border-border bg-background/60 text-muted-foreground")}><span>🇬🇧 English</span>{getLang() === "en" && <Check className="size-4 shrink-0" />}</button>
            </div>
          </div>
        </div>,
        document.body,
      )}
    </div>
  );
}
