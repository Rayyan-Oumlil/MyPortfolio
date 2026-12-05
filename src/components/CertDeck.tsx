import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger, prefersReducedMotion } from "../lib/motion";

const CERTS = [
  { issuer: "AWS", name: "Cloud Practitioner", logo: null as string | null },
  { issuer: "AWS", name: "AI Practitioner", logo: null },
  { issuer: "NVIDIA", name: "Generative AI LLMs", sub: "NCA-GENL prep", logo: "/certs/nvidia.png", url: "https://www.coursera.org/account/accomplishments/specialization/certificate/E78WREH80WBT", cta: "Certificate" },
  { issuer: "Oracle", name: "OCI Architect Associate", logo: "/certs/oracle.png", url: "https://catalog-education.oracle.com/ords/certview/sharebadge?id=348CBC5F3147F8A0DE830CEB2B033A3934E1AA3C2405F280F8F4BE2D28ADDD20", cta: "Badge" },
  { issuer: "Oracle", name: "OCI Foundations Associate", logo: "/certs/oracle.png" },
  { issuer: "Oracle", name: "Generative AI Professional", logo: "/certs/oracle.png" },
  { issuer: "Oracle", name: "AI Foundations Associate", logo: "/certs/oracle.png" },
] as { issuer: string; name: string; sub?: string; logo: string | null; url?: string; cta?: string }[];

/**
 * A stacked deck of credentials. Hover lifts one card and parts the others;
 * a holographic sheen follows the cursor.
 */
const CertDeck = () => {
  const deckRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const deck = deckRef.current;
    if (!deck) return;
    const cards = Array.from(deck.querySelectorAll<HTMLElement>(".ccard"));
    const reduce = prefersReducedMotion();
    const fine = window.matchMedia("(hover: hover) and (min-width: 700px)").matches;
    const cleanups: Array<() => void> = [];

    const ctx = gsap.context(() => {
      if (reduce) return;
      gsap.from(cards, {
        x: (i) => -i * 110,
        rotate: (i) => (i - 3) * -4,
        opacity: 0,
        duration: 1.1,
        ease: "expo.out",
        stagger: 0.07,
        scrollTrigger: { trigger: deck, start: "top 82%", once: true },
      });
    }, deck);

    if (fine && !reduce) {
      const fan = (i: number) =>
        cards.forEach((c, j) =>
          gsap.to(c, {
            x: j < i ? -20 : j > i ? 56 : 0,
            y: j === i ? -30 : 0,
            rotate: j === i ? 0 : (j - i) * 1.4,
            scale: j === i ? 1.06 : 1,
            zIndex: j === i ? 20 : 1,
            duration: 0.5,
            ease: "power3.out",
            overwrite: "auto",
          })
        );
      const rest = () =>
        cards.forEach((c) =>
          gsap.to(c, { x: 0, y: 0, rotate: 0, scale: 1, zIndex: 1, duration: 0.6, ease: "power3.out", overwrite: "auto" })
        );
      cards.forEach((card, i) => {
        const enter = () => fan(i);
        const move = (e: MouseEvent) => {
          const r = card.getBoundingClientRect();
          card.style.setProperty("--mx", `${((e.clientX - r.left) / r.width) * 100}%`);
          card.style.setProperty("--my", `${((e.clientY - r.top) / r.height) * 100}%`);
        };
        card.addEventListener("mouseenter", enter);
        card.addEventListener("focusin", enter);
        card.addEventListener("mousemove", move);
        cleanups.push(() => {
          card.removeEventListener("mouseenter", enter);
          card.removeEventListener("focusin", enter);
          card.removeEventListener("mousemove", move);
        });
      });
      deck.addEventListener("mouseleave", rest);
      deck.addEventListener("focusout", rest);
      cleanups.push(() => { deck.removeEventListener("mouseleave", rest); deck.removeEventListener("focusout", rest); });
    }

    return () => { ctx.revert(); cleanups.forEach((f) => f()); ScrollTrigger.refresh(); };
  }, []);

  return (
    <div className="deck" ref={deckRef}>
      {CERTS.map((c) => {
        const body = (
          <>
            <div className="ccard-sheen" />
            <div className="ccard-top">
              {c.logo ? (
                <img src={c.logo} alt="" />
              ) : (
                <span className="ccard-aws">aws</span>
              )}
              <span>{c.issuer}</span>
            </div>
            <div className="ccard-name">{c.name}</div>
            {c.sub && <div className="ccard-sub">{c.sub}</div>}
            {c.url && <div className="ccard-cta">{c.cta} ↗</div>}
          </>
        );
        return c.url ? (
          <a className="ccard" key={c.issuer + c.name} href={c.url} target="_blank" rel="noopener">{body}</a>
        ) : (
          <div className="ccard" key={c.issuer + c.name} tabIndex={0}>{body}</div>
        );
      })}
    </div>
  );
};

export default CertDeck;
