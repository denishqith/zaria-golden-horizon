import { useEffect, useRef } from "react";

export function MotionEffects() {
  const progress = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const desktop = window.matchMedia("(min-width: 768px) and (hover: hover) and (pointer: fine)");
    let scrollFrame = 0;
    let pointerFrame = 0;
    let tilted: HTMLElement | null = null;
    let hero: HTMLElement | null = null;
    const reset = () => {
      tilted?.style.removeProperty("--tilt-x");
      tilted?.style.removeProperty("--tilt-y");
      hero?.style.removeProperty("--parallax-x");
      hero?.style.removeProperty("--parallax-y");
      tilted = null; hero = null;
    };
    const updateScroll = () => {
      cancelAnimationFrame(scrollFrame);
      scrollFrame = requestAnimationFrame(() => {
        const range = document.documentElement.scrollHeight - window.innerHeight;
        const fraction = range > 0 ? Math.max(0, Math.min(window.scrollY / range, 1)) : 0;
        if (progress.current) progress.current.style.transform = `scaleX(${fraction})`;
      });
    };
    const pointer = (event: PointerEvent) => {
      if (reduced.matches || !desktop.matches || event.pointerType !== "mouse") return;
      const target = event.target instanceof Element ? event.target : null;
      const card = target?.closest<HTMLElement>(".service-tilt") ?? null;
      const nextHero = target?.closest<HTMLElement>(".motion-hero") ?? null;
      const { clientX, clientY } = event;
      cancelAnimationFrame(pointerFrame);
      pointerFrame = requestAnimationFrame(() => {
        if (tilted !== card || hero !== nextHero) reset();
        tilted = card; hero = nextHero;
        if (card) {
          const rect = card.getBoundingClientRect();
          card.style.setProperty("--tilt-x", `${(0.5 - (clientY - rect.top) / rect.height) * 5}deg`);
          card.style.setProperty("--tilt-y", `${((clientX - rect.left) / rect.width - 0.5) * 5}deg`);
        }
        if (nextHero) {
          const rect = nextHero.getBoundingClientRect();
          nextHero.style.setProperty("--parallax-x", `${((clientX - rect.left) / rect.width - 0.5) * 10}px`);
          nextHero.style.setProperty("--parallax-y", `${((clientY - rect.top) / rect.height - 0.5) * 10}px`);
        }
      });
    };
    const resize = new ResizeObserver(updateScroll);
    resize.observe(document.body);
    window.addEventListener("scroll", updateScroll, { passive: true });
    window.addEventListener("pointermove", pointer, { passive: true });
    document.documentElement.addEventListener("pointerleave", reset);
    reduced.addEventListener("change", reset);
    desktop.addEventListener("change", reset);
    updateScroll();
    return () => {
      cancelAnimationFrame(scrollFrame); cancelAnimationFrame(pointerFrame); reset(); resize.disconnect();
      window.removeEventListener("scroll", updateScroll); window.removeEventListener("pointermove", pointer);
      document.documentElement.removeEventListener("pointerleave", reset);
      reduced.removeEventListener("change", reset); desktop.removeEventListener("change", reset);
    };
  }, []);
  return <div ref={progress} aria-hidden="true" className="scroll-progress" />;
}