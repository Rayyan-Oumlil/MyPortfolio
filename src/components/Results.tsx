import { useEffect, useRef } from "react";
import { useLang } from "../context/LanguageContext";
import { gsap, ScrollTrigger, prefersReducedMotion } from "../lib/motion";

/**
 * Results as a split-flap departures board: every character cycles through
 * random glyphs before landing, and a row re-flips when you hover it.
 */
const EVENT_W = 20;
const RESULT_W = 16;
const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/.'-";

const ROWS = [
  { event: "CS GAMES 2026", result: "4TH / 22 SCHOOLS", note: "", hot: true },
  { event: "DATATHON 2026", result: "FINALIST", note: "Smart Finance Hub", hot: false },
  { event: "DIGITAL HEALTH 2025", result: "3RD PLACE", note: "CareCircle", hot: true },
  { event: "DATATHON 2025", result: "FINALIST", note: "ReguAI", hot: false },
  { event: "POLYAI CODE ML 2025", result: "TOP 7 / 150+", note: "Oil price predictor", hot: true },
  { event: "MIL'HAQ FEST 2025", result: "TOP 3", note: "Mila quantum ML", hot: false },
];

const pad = (s: string, n: number) => s.padEnd(n, " ");

const Cells = ({ text, width }: { text: string; width: number }) => (
  <span className="flap-group" aria-hidden="true">
    {[...pad(text, width)].map((c, i) => (
      <span className="flap" data-final={c} key={i}>{c === " " ? " " : c}</span>
    ))}
  </span>
);

const scramble = (cells: HTMLElement[], delayBase = 0) => {
  cells.forEach((cell, i) => {
    const final = cell.dataset.final ?? " ";
    if (final === " ") { cell.textContent = " "; return; }
    const state = { p: 0 };
    gsap.to(state, {
      p: 1,
      duration: 0.55 + Math.random() * 0.7,
      delay: delayBase + i * 0.025,
      ease: "none",
      overwrite: false,
      onStart: () => cell.classList.add("flipping"),
      onUpdate: () => {
        cell.textContent = state.p > 0.92 ? final : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      },
      onComplete: () => { cell.textContent = final; cell.classList.remove("flipping"); },
    });
  });
};

const Results = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const { lang, t } = useLang();

  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;
    const revealObs = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("in"); revealObs.unobserve(e.target); }
      }),
      { threshold: 0.12 }
    );
    root.querySelectorAll(".reveal").forEach((el) => revealObs.observe(el));

    const rows = Array.from(root.querySelectorAll<HTMLElement>(".board-row"));
    const reduce = prefersReducedMotion();
    const cleanups: Array<() => void> = [];

    const st = ScrollTrigger.create({
      trigger: root.querySelector(".board"),
      start: "top 78%",
      once: true,
      onEnter: () => {
        if (reduce) return;
        rows.forEach((row, r) => scramble(Array.from(row.querySelectorAll<HTMLElement>(".flap")), r * 0.18));
      },
    });

    if (!reduce && window.matchMedia("(hover: hover)").matches) {
      rows.forEach((row) => {
        const onEnter = () => scramble(Array.from(row.querySelectorAll<HTMLElement>(".flap")));
        row.addEventListener("mouseenter", onEnter);
        cleanups.push(() => row.removeEventListener("mouseenter", onEnter));
      });
    }

    return () => { revealObs.disconnect(); st.kill(); cleanups.forEach((f) => f()); gsap.killTweensOf(root.querySelectorAll(".flap")); };
  }, []);

  return (
    <section id="awards" ref={sectionRef}>
      <div className="section-header reveal">
        <span className="idx">05 /</span>
        <span>{t("Competitions", "Compétitions")}</span>
        <span className="line" />
        <span>// {t("hover a row", "survolez une ligne")}</span>
      </div>
      <h2 className="section-title reveal">
        {lang === "fr" ? <>Compétitions<em>.</em></> : <>Competitions<em>.</em></>}
      </h2>

      <div className="board reveal" role="table" aria-label={t("Competition results", "Résultats de compétitions")}>
        {ROWS.map((r) => (
          <div
            className={"board-row" + (r.hot ? " hot" : "")}
            role="row"
            key={r.event}
            aria-label={`${r.event}: ${r.result}${r.note ? ` (${r.note})` : ""}`}
          >
            <Cells text={r.event} width={EVENT_W} />
            <Cells text={r.result} width={RESULT_W} />
            <span className="sr-only" role="cell">{`${r.event}: ${r.result}${r.note ? ` (${r.note})` : ""}`}</span>
            <span className="board-note" aria-hidden="true">{r.note}</span>
          </div>
        ))}
      </div>
    </section>
  );
};

export default Results;
