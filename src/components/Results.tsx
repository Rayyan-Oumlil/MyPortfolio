import { useCallback, useEffect, useRef, useState } from "react";
import { useLang } from "../context/LanguageContext";
import { gsap, ScrollTrigger, prefersReducedMotion } from "../lib/motion";

/**
 * Competitions as "the field": every competitor is a dot, drawn on a canvas.
 * Pick a competition and the dots re-sort themselves into that event's
 * ranking, with Rayyan's team lit in orange. Dots shy away from the cursor.
 * Only real numbers are drawn as counts (22 schools, 150+ teams); events
 * without a published field size use a podium or a loose cloud instead.
 */
type Kind = "rank" | "podium" | "finalist";
interface Row {
  id: string;
  event: string;
  kind: Kind;
  total?: number;
  lit: number[];
  big: { en: string; fr: string };
  of: { en: string; fr: string };
  note?: string;
}

const ROWS: Row[] = [
  { id: "csg", event: "CS Games 2026", kind: "rank", total: 22, lit: [3], big: { en: "4th", fr: "4e" }, of: { en: "of 22 universities", fr: "sur 22 universités" } },
  { id: "dt26", event: "PolyFinances Datathon 2026", kind: "finalist", lit: [0], big: { en: "Finalist", fr: "Finaliste" }, of: { en: "Smart Finance Hub", fr: "Smart Finance Hub" } },
  { id: "dh", event: "MILA Digital Health 2025", kind: "podium", lit: [2], big: { en: "3rd place", fr: "3e place" }, of: { en: "CareCircle", fr: "CareCircle" } },
  { id: "dt25", event: "PolyFinances Datathon 2025", kind: "finalist", lit: [0], big: { en: "Finalist", fr: "Finaliste" }, of: { en: "ReguAI", fr: "ReguAI" } },
  { id: "pcm", event: "PolyAI Code ML 2025", kind: "rank", total: 150, lit: [0, 1, 2, 3, 4, 5, 6], big: { en: "Top 7", fr: "Top 7" }, of: { en: "of 150+ teams", fr: "sur 150+ équipes" }, note: "Oil price predictor" },
  { id: "mh", event: "Mil'haq Fest 2025", kind: "podium", lit: [0, 1, 2], big: { en: "Top 3", fr: "Top 3" }, of: { en: "Mila quantum ML", fr: "Mila quantum ML" } },
];

const MAX = 150;
const ORANGE = [249, 115, 22];

interface Dot { x: number; y: number; r: number; a: number; hot: number; ahead: number; ox: number; oy: number }
interface Spec { x: number; y: number; r: number; a: number; hot: number; ahead: number }

const hidden = (cx: number, cy: number): Spec => ({ x: cx, y: cy, r: 0, a: 0, hot: 0, ahead: 0 });

function layout(row: Row, W: number, H: number): Spec[] {
  const out: Spec[] = [];
  const cx = W / 2;
  const cy = H / 2;

  if (row.kind === "rank") {
    const n = row.total ?? 0;
    const pad = 34;
    const cols = Math.ceil(Math.sqrt((n * (W - pad * 2)) / (H - pad * 2 - 120)));
    const rows = Math.ceil(n / cols);
    const cw = (W - pad * 2) / cols;
    const ch = (H - pad * 2 - 120) / rows;
    const r = Math.min(9, Math.min(cw, ch) * 0.3);
    const ours = Math.max(...row.lit);
    for (let i = 0; i < n; i++) {
      const lit = row.lit.includes(i);
      out.push({
        x: pad + cw * (i % cols) + cw / 2,
        y: pad + ch * Math.floor(i / cols) + ch / 2,
        r: lit ? r * 1.5 : r,
        a: 1,
        hot: lit ? 1 : 0,
        ahead: i < ours ? 1 : 0,
      });
    }
  } else if (row.kind === "podium") {
    // three pillars of dots: 2nd | 1st | 3rd
    const order = [1, 0, 2];
    const heights = [9, 7, 5];
    const r = Math.min(10, (H - 190) / 24);
    const gap = r * 2.5;
    const base = H - 140;
    order.forEach((place, col) => {
      for (let k = 0; k < heights[place]; k++) {
        const lit = row.lit.includes(place);
        out.push({
          x: W * (0.25 + col * 0.25),
          y: base - k * gap,
          r: lit ? r * 1.15 : r,
          a: 1,
          hot: lit ? 1 : 0,
          ahead: place < Math.max(...row.lit) ? 1 : 0,
        });
      }
    });
  } else {
    // finalist: a loose sunflower cloud, our dot at the centre
    const n = 64;
    const R = Math.min(W, H - 140) * 0.44;
    for (let i = 0; i < n; i++) {
      const rad = R * Math.sqrt(i / n);
      const ang = i * 2.39996323;
      out.push({
        x: cx + Math.cos(ang) * rad,
        y: cy - 50 + Math.sin(ang) * rad,
        r: i === 0 ? 11 : 3 + (i % 3),
        a: i === 0 ? 1 : 0.9 - (i / n) * 0.55,
        hot: i === 0 ? 1 : 0,
        ahead: i > 0 && i < 7 ? 1 : 0,
      });
    }
  }
  while (out.length < MAX) out.push(hidden(cx, cy));
  return out;
}

const Results = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const capRef = useRef<HTMLDivElement>(null);
  const dotsRef = useRef<Dot[]>([]);
  const sizeRef = useRef({ w: 0, h: 0 });
  const mouseRef = useRef({ x: -999, y: -999 });
  const activeRef = useRef(0);
  const userRef = useRef(false);
  const [active, setActive] = useState(0);
  const { lang, t } = useLang();

  const morph = useCallback((idx: number, instant = false) => {
    const { w, h } = sizeRef.current;
    if (!w) return;
    const specs = layout(ROWS[idx], w, h);
    const reduce = prefersReducedMotion();
    dotsRef.current.forEach((d, i) => {
      const s = specs[i];
      gsap.killTweensOf(d);
      if (instant || reduce) Object.assign(d, s);
      else gsap.to(d, { ...s, duration: 1.1, ease: "expo.out", delay: Math.min(i, 60) * 0.006 });
    });
  }, []);

  // canvas, loop, pointer
  useEffect(() => {
    const canvas = canvasRef.current;
    const root = sectionRef.current;
    if (!canvas || !root) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduce = prefersReducedMotion();

    dotsRef.current = Array.from({ length: MAX }, () => ({ x: 0, y: 0, r: 0, a: 0, hot: 0, ahead: 0, ox: 0, oy: 0 }));
    let raf = 0;
    let visible = false;
    let time = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h) return;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sizeRef.current = { w, h };
      morph(activeRef.current, true);
      if (reduce) draw();
    };

    const draw = () => {
      const { w, h } = sizeRef.current;
      ctx.clearRect(0, 0, w, h);
      const m = mouseRef.current;
      for (const d of dotsRef.current) {
        if (d.a < 0.01 || d.r < 0.2) continue;
        let tx = 0;
        let ty = 0;
        const dx = d.x - m.x;
        const dy = d.y - m.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 95 && dist > 0.1) {
          const k = Math.pow(1 - dist / 95, 2) * 30;
          tx = (dx / dist) * k;
          ty = (dy / dist) * k;
        }
        d.ox += (tx - d.ox) * 0.16;
        d.oy += (ty - d.oy) * 0.16;
        const x = d.x + d.ox;
        const y = d.y + d.oy;
        const g = 122 + (255 - 122) * d.ahead;
        const rgb = [0, 1, 2].map((c) => Math.round(g + (ORANGE[c] - g) * d.hot));
        const alpha = d.a * (d.hot > 0.5 ? 1 : 0.2 + d.ahead * 0.7 + (1 - d.ahead) * 0.12);
        ctx.beginPath();
        ctx.arc(x, y, d.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${alpha})`;
        if (d.hot > 0.5) { ctx.shadowColor = "rgba(249,115,22,0.8)"; ctx.shadowBlur = 20; }
        ctx.fill();
        ctx.shadowBlur = 0;
        if (d.hot > 0.5) {
          const ring = d.r + 6 + Math.sin(time * 2.2) * 3;
          ctx.beginPath();
          ctx.arc(x, y, ring, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(249,115,22,${0.35 - 0.15 * Math.sin(time * 2.2)})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    };

    const loop = () => {
      time += 0.016;
      draw();
      raf = requestAnimationFrame(loop);
    };
    const startLoop = () => { if (!raf && !reduce) raf = requestAnimationFrame(loop); };
    const stopLoop = () => { cancelAnimationFrame(raf); raf = 0; };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) startLoop(); else stopLoop();
    });
    io.observe(canvas);

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      mouseRef.current = { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const onLeave = () => { mouseRef.current = { x: -999, y: -999 }; };
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    // the dots rain into the first layout once the section is on screen
    const st = ScrollTrigger.create({
      trigger: canvas,
      start: "top 80%",
      once: true,
      onEnter: () => {
        const { w, h } = sizeRef.current;
        dotsRef.current.forEach((d) => { d.x = w / 2; d.y = -40; d.a = 0; d.r = 0; });
        morph(activeRef.current);
      },
    });

    // idle tour: advance until the visitor takes over
    const tour = window.setInterval(() => {
      if (userRef.current || !visible || reduce) return;
      const next = (activeRef.current + 1) % ROWS.length;
      activeRef.current = next;
      setActive(next);
      morph(next);
    }, 4800);

    const revealObs = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); revealObs.unobserve(e.target); } }),
      { threshold: 0.12 }
    );
    root.querySelectorAll(".reveal").forEach((el) => revealObs.observe(el));

    return () => {
      stopLoop(); io.disconnect(); ro.disconnect(); st.kill(); revealObs.disconnect();
      clearInterval(tour);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
      dotsRef.current.forEach((d) => gsap.killTweensOf(d));
    };
  }, [morph]);

  // caption animation when the selection changes
  useEffect(() => {
    if (prefersReducedMotion() || !capRef.current) return;
    gsap.fromTo(capRef.current.children, { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: "power3.out", stagger: 0.07, overwrite: true });
  }, [active]);

  const pick = (i: number, byUser = true) => {
    if (byUser) userRef.current = true;
    if (i === activeRef.current) return;
    activeRef.current = i;
    setActive(i);
    morph(i);
  };

  const row = ROWS[active];

  return (
    <section id="awards" ref={sectionRef}>
      <div className="section-header reveal">
        <span className="idx">05 /</span>
        <span>{t("Competitions", "Compétitions")}</span>
        <span className="line" />
        <span>// {t("pick one", "choisissez")}</span>
      </div>
      <h2 className="section-title reveal">
        {lang === "fr" ? <>Compétitions<em>.</em></> : <>Competitions<em>.</em></>}
      </h2>

      <div className="comp reveal">
        <ol className="comp-list" aria-label={t("Competitions", "Compétitions")}>
          {ROWS.map((r, i) => (
            <li key={r.id}>
              <button
                className={"comp-item" + (i === active ? " on" : "")}
                aria-pressed={i === active}
                onClick={() => pick(i)}
                onMouseEnter={() => window.matchMedia("(hover: hover)").matches && pick(i)}
                onFocus={() => pick(i)}
              >
                <span className="comp-n">{String(i + 1).padStart(2, "0")}</span>
                <span className="comp-name">{r.event}</span>
                <span className="comp-res">{r.big[lang]}</span>
              </button>
            </li>
          ))}
        </ol>

        <div className="comp-stage">
          <canvas ref={canvasRef} aria-hidden="true" />
          <div className="comp-cap" ref={capRef} aria-live="polite">
            <div className="comp-big">{row.big[lang]}</div>
            <div className="comp-of">{row.of[lang]}{row.note ? ` · ${row.note}` : ""}</div>
            <div className="comp-ev">{row.event}</div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Results;
