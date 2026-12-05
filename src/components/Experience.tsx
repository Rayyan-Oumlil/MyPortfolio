import { useEffect, useRef, useState } from "react";
import { useLang } from "../context/LanguageContext";
import { gsap, ScrollTrigger, prefersReducedMotion } from "../lib/motion";

/**
 * Experience: a timeline of overlapping roles (so concurrent work is visible)
 * driving a detail panel. Hover or click a bar to read that role.
 * Month index 0 = Sep 2025.
 */
const AXIS_START = new Date(2025, 8, 1).getTime();
const MONTH_MS = 30.4375 * 24 * 3600 * 1000;
const NOW = (Date.now() - AXIS_START) / MONTH_MS;
const TOTAL = Math.max(16, Math.ceil(NOW));

const ROLES = [
  {
    id: "nbc",
    org: "National Bank of Canada",
    role: "Full-Stack Software Engineer Intern",
    dates: "Apr 2026 — Present",
    place: "Montréal · Capital Markets IT",
    start: 7,
    end: null as number | null,
    lines: [
      "Built an AI agent that turns analysts' questions into SQL (AWS Bedrock)",
      "Shipped admin-console features that replace manual analyst work",
      "ISO 20022 payment parsing, delivered before SWIFT's Nov 2026 deadline",
      "Migrated 100+ repos to GitHub Enterprise Cloud",
    ],
    stack: ["Java", "Spring Boot", "React", "AWS Bedrock", "Kubernetes"],
  },
  {
    id: "polyai",
    org: "PolyAI",
    role: "Software Developer",
    dates: "Mar 2026 — Present",
    place: "Montréal · Polytechnique Montréal AI club",
    start: 6,
    end: null as number | null,
    lines: [
      "Backend for CoFoundAI: team matching for 300+ student participants",
      "Migrated the AWS serverless stack behind HxBuddy, the CodeML scoring platform",
    ],
    stack: ["Supabase", "PostgreSQL", "Lambda", "AppSync"],
  },
  {
    id: "adven",
    org: "Adven Consulting",
    role: "Software Engineer Intern",
    dates: "Sep 2025 — Apr 2026",
    place: "Sherbrooke, QC",
    start: 0,
    end: 8,
    lines: [
      "5 REST microservices for the RoutIA marketplace, serving 2,000+ external users",
      "p95 geo-query latency from 1.8s down to 400ms",
      "Mentored 4 incoming interns",
    ],
    stack: ["Java", "Spring Boot", "PostGIS", "Redis"],
  },
  {
    id: "hec",
    org: "Club de Trading HEC",
    role: "Analyst",
    dates: "Sep 2025 — Mar 2026",
    place: "HEC Montréal",
    start: 0,
    end: 7,
    lines: [
      "1 of 5 student-led strategy teams in HEC's quant research fund",
      "XGBoost FX signal model that beat buy-and-hold on held-out data",
    ],
    stack: ["Python", "XGBoost", "Backtesting"],
  },
];

const monthLabel = (i: number) => {
  const d = new Date(2025, 8 + i, 1);
  return d.toLocaleString("en-US", { month: "short" }).toUpperCase() + " " + String(d.getFullYear()).slice(2);
};

const Experience = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const detailRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState("nbc");
  const [openM, setOpenM] = useState("nbc");
  const { t, lang } = useLang();
  const fmtDates = (d: string) =>
    lang === "fr" ? d.replace("Present", "aujourd'hui").replace("Sep", "sept.").replace("Apr", "avr.").replace("Mar", "mars") : d;

  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("in"); observer.unobserve(e.target); }
      }),
      { threshold: 0.12 }
    );
    root.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

    const ctx = gsap.context(() => {
      if (prefersReducedMotion()) return;
      const trig = { trigger: ".tl", start: "top 80%", once: true };
      gsap.from(".tl-bar", { scaleX: 0, transformOrigin: "left center", duration: 1.1, ease: "expo.out", stagger: 0.12, scrollTrigger: trig });
      gsap.from(".tl-label", { x: -16, opacity: 0, duration: 0.7, ease: "power3.out", stagger: 0.12, scrollTrigger: trig });
    }, root);

    return () => { observer.disconnect(); ctx.revert(); ScrollTrigger.refresh(); };
  }, []);

  useEffect(() => {
    if (prefersReducedMotion() || !detailRef.current) return;
    gsap.fromTo(
      detailRef.current.querySelectorAll(".xd-line, .xd-org, .xd-role, .xd-meta, .exp-stack span"),
      { y: 14, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.5, ease: "power3.out", stagger: 0.05, overwrite: true }
    );
  }, [active]);

  const current = ROLES.find((r) => r.id === active)!;

  return (
    <section id="work" ref={sectionRef}>
      <div className="section-header reveal">
        <span className="idx">03 /</span>
        <span>{t("Experience", "Expérience")}</span>
        <span className="line" />
        <span>// {t("hover a role", "survolez un rôle")}</span>
      </div>
      <h2 className="section-title reveal">{t("Experience", "Expérience")}<em>.</em></h2>

      <div className="tl reveal" role="group" aria-label="Roles on a timeline">
        <div className="tl-row tl-axis">
          <div className="tl-label" />
          <div className="tl-track" style={{ "--m": TOTAL } as React.CSSProperties}>
            {Array.from({ length: TOTAL + 1 }, (_, i) => (
              <span key={i} className={"tl-tick" + (i % 4 === 0 ? " major" : "")} style={{ left: `${(i / TOTAL) * 100}%` }}>
                {i % 4 === 0 ? monthLabel(i) : ""}
              </span>
            ))}
          </div>
        </div>

        {ROLES.map((r, idx) => {
          const end = r.end ?? NOW;
          const months = Math.max(1, Math.round(end - r.start));
          return (
            <button
              key={r.id}
              className={"tl-row" + (active === r.id ? " is-active" : "")}
              onClick={() => setActive(r.id)}
              onMouseEnter={() => setActive(r.id)}
              onFocus={() => setActive(r.id)}
              aria-pressed={active === r.id}
              aria-controls="tl-detail"
            >
              <div className="tl-label">
                <span className="tl-org">{r.org}</span>
                <span className="tl-role">{r.role}</span>
              </div>
              <div className="tl-track" style={{ "--m": TOTAL } as React.CSSProperties}>
                <div className="tl-bar" style={{ left: `${(r.start / TOTAL) * 100}%`, width: `${((end - r.start) / TOTAL) * 100}%` }}>
                  <span>{months} {t("mo", "mois")}</span>
                  {r.end === null && <i className="tl-live" />}
                </div>
                <span className="tl-now" style={{ left: `${(NOW / TOTAL) * 100}%` }}>{idx === 0 && <b>{t("now", "auj.")}</b>}</span>
              </div>
            </button>
          );
        })}
      </div>

      <div className="xm">
        {ROLES.map((r) => {
          const open = openM === r.id;
          return (
            <div key={r.id} className={"xm-card" + (open ? " open" : "")}>
              <button className="xm-head" aria-expanded={open} onClick={() => setOpenM(open ? "" : r.id)}>
                <span className="xm-dates">{fmtDates(r.dates)}</span>
                <span className="xm-org">{r.org}</span>
                <span className="xm-role">{r.role}</span>
                <b aria-hidden="true">{open ? "−" : "+"}</b>
              </button>
              <div className="xm-body" aria-hidden={!open}>
                <div>
                  <p className="xm-place">{r.place}</p>
                  <ol className="xd-lines">
                    {r.lines.map((l, i) => (
                      <li className="xd-line" key={l}><span>{String(i + 1).padStart(2, "0")}</span>{l}</li>
                    ))}
                  </ol>
                  <div className="exp-stack">{r.stack.map((s) => <span key={s}>{s}</span>)}</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="xd" id="tl-detail" ref={detailRef} key={current.id}>
        <div className="xd-head">
          <div className="xd-meta">{fmtDates(current.dates)}</div>
          <h3 className="xd-org">{current.org}</h3>
          <div className="xd-role">{current.role}</div>
          <div className="xd-meta">{current.place}</div>
        </div>
        <ol className="xd-lines">
          {current.lines.map((l, i) => (
            <li className="xd-line" key={l}>
              <span>{String(i + 1).padStart(2, "0")}</span>
              {l}
            </li>
          ))}
        </ol>
        <div className="exp-stack xd-stack">
          {current.stack.map((s) => <span key={s}>{s}</span>)}
        </div>
      </div>
    </section>
  );
};

export default Experience;
