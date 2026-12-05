import { useEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "../lib/motion";

const Letters = ({ text }: { text: string }) => (
  <>
    {[...text].map((c, i) => (
      <span className="hn-mask" key={i}>
        <span className="hn-ch">{c}</span>
      </span>
    ))}
  </>
);

/**
 * The name is made of letters that thicken as the cursor approaches
 * (Bricolage Grotesque is a variable font, so weight is continuous).
 * The loop only runs while something is moving; it reads all positions
 * first and writes after, to avoid layout thrash.
 */
const HeroName = () => {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const chars = Array.from(root.querySelectorAll<HTMLElement>(".hn-ch"));
    const reduce = prefersReducedMotion();

    const ctx = gsap.context(() => {
      if (!reduce) {
        gsap.from(chars, { yPercent: 115, rotate: 8, duration: 1.2, ease: "expo.out", stagger: 0.045, delay: 0.15 });
      }
    }, root);

    const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches && !reduce;
    let raf = 0;
    let running = false;
    let mx = -9999;
    let my = -9999;
    const base = 420;
    const peak = 840;
    const radius = 230;
    const weights = chars.map(() => base);
    const cx = chars.map(() => 0);
    const cy = chars.map(() => 0);

    const tick = () => {
      // read pass
      chars.forEach((el, i) => {
        const r = el.getBoundingClientRect();
        cx[i] = r.left + r.width / 2;
        cy[i] = r.top + r.height / 2;
      });
      // write pass
      let moving = false;
      chars.forEach((el, i) => {
        const d = Math.hypot(mx - cx[i], my - cy[i]);
        const k = Math.pow(Math.max(0, 1 - d / radius), 1.6);
        const target = base + (peak - base) * k;
        weights[i] += (target - weights[i]) * 0.14;
        if (Math.abs(target - weights[i]) > 0.5) moving = true;
        el.style.fontVariationSettings = `"wght" ${weights[i].toFixed(0)}`;
        // `translate` is separate from the `transform` GSAP animates, so they don't fight
        el.style.translate = `0 ${(-8 * k).toFixed(2)}px`;
      });
      if (moving) raf = requestAnimationFrame(tick);
      else running = false;
    };
    const start = () => { if (!running) { running = true; raf = requestAnimationFrame(tick); } };
    const onMove = (e: MouseEvent) => { mx = e.clientX; my = e.clientY; start(); };
    const onLeave = () => { mx = -9999; my = -9999; start(); };

    if (canHover) {
      window.addEventListener("mousemove", onMove, { passive: true });
      document.addEventListener("mouseleave", onLeave);
    }

    return () => {
      ctx.revert();
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return (
    <h1 className="hero-name" ref={ref} aria-label="Rayyan Oumlil">
      <span className="hn-word" aria-hidden="true"><Letters text="Rayyan" /></span>{" "}
      <em className="hn-word" aria-hidden="true"><Letters text="Oumlil." /></em>
    </h1>
  );
};

export default HeroName;
