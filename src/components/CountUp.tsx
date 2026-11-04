import { useEffect, useRef, useState } from "react";

/** Keeps the final text's footprint and accessible value throughout the animation. */
export function CountUp({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [frame, setFrame] = useState<string | null>(null);
  useEffect(() => {
    setFrame(null);
    const el = ref.current;
    const match = text.match(/^([\d,]+(?:\.\d+)?)(.*)$/);
    if (!el || !match || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const value = Number(match[1]?.replaceAll(",", ""));
    if (!Number.isFinite(value) || value === 0) return;
    const decimals = match[1]?.split(".")[1]?.length ?? 0;
    let raf = 0;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const stop = () => { cancelAnimationFrame(raf); setFrame(null); };
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      if (motion.matches) return;
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min((now - start) / 1100, 1);
        const x = t - 1;
        const eased = 1 + 2.2 * x ** 3 + 1.2 * x ** 2;
        if (t === 1) { setFrame(null); return; }
        setFrame(`${Math.max(0, value * eased).toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}${match[2]}`);
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.3 });
    observer.observe(el);
    motion.addEventListener("change", stop);
    return () => { observer.disconnect(); cancelAnimationFrame(raf); motion.removeEventListener("change", stop); };
  }, [text]);
  return <span ref={ref} className="count-up"><span className={frame === null ? undefined : "invisible"}>{text}</span>{frame !== null && <span aria-hidden="true" className="count-up-frame">{frame}</span>}</span>;
}