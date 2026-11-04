import { useEffect } from "react";

/** Observes newly loaded/filtered content as well as the initial page. */
export function useReveal(key: string) {
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches) return;
    const tracked = new Set<HTMLElement>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }, { threshold: 0.08, rootMargin: "0px 0px -40px 0px" });
    const selector = "main > section, main .hairline-card, main [data-cascade] > *";
    const observe = (el: HTMLElement) => {
        if (tracked.has(el)) return;
        tracked.add(el);
        const sibs = el.parentElement ? Array.from(el.parentElement.children).indexOf(el) : 0;
        el.style.setProperty("--reveal-delay", `${Math.min(sibs, 5) * 65}ms`);
        el.classList.add("reveal");
        io.observe(el);
    };
    document.querySelectorAll<HTMLElement>(selector).forEach(observe);
    const mutations = new MutationObserver(records => {
      records.forEach(record => record.addedNodes.forEach(node => {
        if (!(node instanceof HTMLElement)) return;
        if (node.matches(selector)) observe(node);
        node.querySelectorAll<HTMLElement>(selector).forEach(observe);
      }));
    });
    mutations.observe(document.body, { childList: true, subtree: true });
    const showAll = () => {
      if (!reduced.matches) return;
      tracked.forEach(el => el.classList.add("in"));
      io.disconnect(); mutations.disconnect();
    };
    reduced.addEventListener("change", showAll);
    return () => {
      io.disconnect(); mutations.disconnect(); reduced.removeEventListener("change", showAll);
      tracked.forEach(el => {
        el.classList.remove("reveal", "in");
        el.style.removeProperty("--reveal-delay");
      });
    };
  }, [key]);
}
