import { useEffect } from "react";

/** Adds staggered fade/slide-up reveals to sections and cards as they enter the viewport. */
export function useReveal(key: string) {
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }, { threshold: 0.08, rootMargin: "0px 0px -40px 0px" });
    const t = setTimeout(() => {
      document.querySelectorAll<HTMLElement>("main > section, main .hairline-card").forEach((el) => {
        if (el.classList.contains("reveal")) return;
        const sibs = el.parentElement ? Array.from(el.parentElement.children).indexOf(el) : 0;
        el.style.setProperty("--reveal-delay", `${Math.min(sibs, 6) * 80}ms`);
        el.classList.add("reveal");
        io.observe(el);
      });
    }, 50);
    return () => { clearTimeout(t); io.disconnect(); };
  }, [key]);
}
