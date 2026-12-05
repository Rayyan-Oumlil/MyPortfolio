import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Count every [data-to] element under `root` from 0 to its target.
 * Attributes: data-to (number), data-dec (decimals), data-prefix, data-suffix.
 */
export function countUp(root: Element, duration = 1.8) {
  root.querySelectorAll<HTMLElement>("[data-to]").forEach((el) => {
    const to = parseFloat(el.dataset.to ?? "0");
    const dec = parseInt(el.dataset.dec ?? "0", 10);
    const prefix = el.dataset.prefix ?? "";
    const suffix = el.dataset.suffix ?? "";
    const fmt = (v: number) =>
      prefix + v.toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suffix;
    if (prefersReducedMotion()) { el.textContent = fmt(to); return; }
    const state = { v: 0 };
    el.textContent = fmt(0);
    gsap.to(state, {
      v: to,
      duration,
      ease: "power3.out",
      onUpdate: () => { el.textContent = fmt(state.v); },
    });
  });
}

export { gsap, ScrollTrigger };
