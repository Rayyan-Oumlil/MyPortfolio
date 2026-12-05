import { useEffect, useRef, useState } from "react";
import { useLang } from "../context/LanguageContext";
import { gsap, ScrollTrigger, prefersReducedMotion } from "../lib/motion";
import ProjectViewer, { type Shot } from "./ProjectViewer";

const PROJECTS: {
  tag: string;
  headline: string;
  line: string;
  chips: string[];
  proof?: string;
  host: string;
  shots?: Shot[];
  art?: "ring" | "code";
  title: string;
  links: { label: string; href: string }[];
}[] = [
  {
    tag: "B2B · Open source · Solo",
    title: "OpenProxyAI",
    host: "openproxyai.com",
    shots: [
      { src: "/projects/openproxyai-console.webp", alt: "Admin console: the model registry, with data class, regions and retention per model" },
      { src: "/projects/openproxyai-site.webp", alt: "openproxyai.com: an in-browser demo that stops a Social Security number before it reaches the model" },
    ],
    headline: "Enterprise LLM gateway",
    line: "One governed API in front of OpenAI, Anthropic, Azure and Mistral. Built solo and open source.",
    chips: ["SSO & SCIM", "Team budgets", "Stripe billing", "MCP guardrails"],
    links: [
      { label: "Site", href: "https://openproxyai.com" },
      { label: "GitHub", href: "https://github.com/Rayyan-Oumlil/OpenProxyAI" },
    ],
  },
  {
    tag: "Open source · PyPI",
    title: "agent-jit",
    host: "pypi.org/project/agent-jit-runtime",
    art: "code",
    headline: "Compiles LLM agents into code",
    line: "Repeated tool-call traces become guarded Python, with fallback to the agent when something drifts.",
    chips: ["Write-ahead journal", "Blocked 12/12 bad writes"],
    proof: "~24% fewer tokens on Claude Haiku",
    links: [{ label: "GitHub", href: "https://github.com/Rayyan-Oumlil/agent-jit" }],
  },
  {
    tag: "Datathon 2026 · Co-built",
    title: "Smart Finance Hub",
    host: "localhost",
    shots: [{ src: "/projects/smartfinancehub-markets.webp", alt: "Markets view: live indices and an S&P 500 heatmap sized by market cap" }],
    headline: "An AI investor that can't invent numbers",
    line: "An orchestrator plus seven subagents. Every figure comes from tested code, and replies with unsourced numbers are rejected.",
    chips: ["Bedrock Guardrail", "Undoable actions"],
    proof: "PolyFinances Datathon finalist",
    links: [{ label: "GitHub", href: "https://github.com/Rayyan-Oumlil/Datathon2026-Next-Smart-Finance-Hub" }],
  },
  {
    tag: "C++ · Quant",
    title: "RiskEngine-CPP",
    host: "localhost",
    shots: [{ src: "/projects/riskengine-dashboard.webp", alt: "Local dashboard: Black-Scholes, binomial trees and Monte Carlo cross-checked side by side" }],
    headline: "Options pricing & risk in C++",
    line: "Black-Scholes, binomial and Monte Carlo, with VaR and stress tests on the 2008 and 2020 crashes.",
    chips: ["Greeks", "Race-free under ThreadSanitizer"],
    proof: "3.67× speedup on 4 cores",
    links: [{ label: "GitHub", href: "https://github.com/Rayyan-Oumlil/RiskEngine-CPP" }],
  },
  {
    tag: "Datathon 2025",
    title: "ReguAI",
    host: "localhost:8501",
    shots: [
      { src: "/projects/reguai-dashboard.webp", alt: "Portfolio dashboard: S&P 500 market cap by sector" },
      { src: "/projects/reguai-impact.webp", alt: "Impact analysis: free-cash-flow and risk-premium distributions" },
    ],
    headline: "From regulation to portfolio impact",
    line: "Reads global regulations and scores their effect on S&P 500 firms.",
    chips: ["RAG", "LegalBERT", "AWS Bedrock"],
    proof: "PolyFinances Datathon finalist",
    links: [{ label: "GitHub", href: "https://github.com/Rayyan-Oumlil/ReguAI" }],
  },
  {
    tag: "Hackathon · MILA",
    title: "CareCircle",
    host: "6 agents",
    art: "ring",
    headline: "Six agents for mental-health first responders",
    line: "Early detection, assessment and referral for students in distress.",
    chips: ["CrewAI", "Multi-agent"],
    proof: "3rd place, Hackathon Santé Numérique",
    links: [{ label: "GitHub", href: "https://github.com/Rayyan-Oumlil/CareCircle" }],
  },
  {
    tag: "Multi-agent",
    title: "CustoFlow",
    host: "custo-flow.vercel.app",
    shots: [{ src: "/projects/custoflow-dashboard.webp", alt: "Support dashboard: interactions, satisfaction and the five agents' workloads" }],
    headline: "Support that answers in seconds",
    line: "Five agents handle routing, memory and ticketing for customer queries.",
    chips: ["Google ADK", "FAISS"],
    proof: "80%+ of queries automated",
    links: [
      { label: "Live", href: "https://custo-flow.vercel.app" },
      { label: "GitHub", href: "https://github.com/Rayyan-Oumlil/CustoFlow" },
    ],
  },
  {
    tag: "Full-stack · Course project",
    title: "MaVille",
    host: "localhost:3000",
    shots: [{ src: "/projects/maville-overview.webp", alt: "MaVille resident dashboard: problem and project counters, activity chart, recent problems" }],
    headline: "Roadwork coordination for Montréal",
    line: "Residents report problems, providers apply, city agents validate. Real-time WebSocket alerts and role-based access.",
    chips: ["Spring Boot", "Next.js", "PostgreSQL", "Docker"],
    links: [{ label: "GitHub", href: "https://github.com/Rayyan-Oumlil/MaVille-ift2255" }],
  },
  {
    tag: "Microservices",
    title: "Taskify",
    host: "docker compose",
    art: "code",
    headline: "A task manager in Go microservices",
    line: "Four-plus independent services behind an API gateway, one database per service.",
    chips: ["Go", "Gin", "Next.js", "PostgreSQL"],
    links: [{ label: "GitHub", href: "https://github.com/Rayyan-Oumlil/Taskify" }],
  },
  {
    tag: "Multi-agent",
    title: "BuyBuddy",
    host: "langgraph",
    art: "code",
    headline: "A shopping assistant that compares prices",
    line: "LangGraph agents handle query understanding, product search and price comparison.",
    chips: ["FastAPI", "React", "LangGraph"],
    links: [{ label: "GitHub", href: "https://github.com/Rayyan-Oumlil/BuyBuddy" }],
  },
  {
    tag: "Computer vision",
    title: "Emotion Detection",
    host: "fastapi · websocket",
    shots: [{ src: "/projects/emotion-confusion.webp", alt: "Confusion matrix of the emotion classifier on the test set" }],
    headline: "Real-time emotion detection",
    line: "A CNN trained on FER2013 classifies seven emotions from a webcam, in a desktop GUI or over a FastAPI WebSocket.",
    chips: ["PyTorch", "OpenCV", "FastAPI"],
    links: [{ label: "GitHub", href: "https://github.com/Rayyan-Oumlil/EmotionDetectionSystem" }],
  },
  {
    tag: "Hackathon · PolyAI",
    title: "Oil Price Predictor",
    host: "finbert · xgboost",
    art: "code",
    headline: "Oil price direction from the news",
    line: "FinBERT sentiment on 10,000+ articles plus time-series features, 68% directional accuracy. Team project.",
    chips: ["PyTorch", "FinBERT", "XGBoost"],
    proof: "Top 7 of 150+ teams",
    links: [{ label: "GitHub (team)", href: "https://github.com/19ndc2/News_Based_Oil_Price_Predictor" }],
  },
];

const Projects = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const { lang, t } = useLang();
  const [view, setView] = useState<{ p: number; i: number } | null>(null);

  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;
    const reduce = prefersReducedMotion();

    const revealObs = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("in"); revealObs.unobserve(e.target); }
      }),
      { threshold: 0.12 }
    );
    root.querySelectorAll(".reveal").forEach((el) => revealObs.observe(el));

    const cleanups: Array<() => void> = [];

    // Card tilt + cursor spotlight
    if (window.matchMedia("(hover: hover)").matches && !reduce) {
      root.querySelectorAll<HTMLElement>(".pcard").forEach((card) => {
        const rx = gsap.quickTo(card, "rotationX", { duration: 0.5, ease: "power3.out" });
        const ry = gsap.quickTo(card, "rotationY", { duration: 0.5, ease: "power3.out" });
        const move = (e: MouseEvent) => {
          const r = card.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width;
          const py = (e.clientY - r.top) / r.height;
          ry((px - 0.5) * 10);
          rx((0.5 - py) * 10);
          card.style.setProperty("--mx", `${px * 100}%`);
          card.style.setProperty("--my", `${py * 100}%`);
        };
        const leave = () => { rx(0); ry(0); };
        card.addEventListener("mousemove", move);
        card.addEventListener("mouseleave", leave);
        cleanups.push(() => {
          card.removeEventListener("mousemove", move);
          card.removeEventListener("mouseleave", leave);
        });
      });
    }

    // Horizontal scroll, pinned on desktop; native snap-scroll on small screens
    const mm = gsap.matchMedia();
    mm.add("(min-width: 900px)", () => {
      if (reduce) return;
      const stage = root.querySelector<HTMLElement>(".proj-stage")!;
      const track = root.querySelector<HTMLElement>(".proj-track")!;
      const bar = root.querySelector<HTMLElement>(".proj-progress i")!;
      const gutter = () => parseFloat(getComputedStyle(track.parentElement!).paddingLeft) || 40;
      const distance = () => Math.max(0, track.scrollWidth - window.innerWidth + 40 + gutter());
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: stage,
          pin: true,
          pinSpacing: true,
          scrub: 0.6,
          // centre the cards on screen; on short screens, pin just under the nav instead
          start: () => (stage.offsetHeight > window.innerHeight - 110 ? "top 90px" : "center center"),
          end: () => "+=" + distance(),
          invalidateOnRefresh: true,
        },
      })
        .to(track, { x: () => -distance() }, 0)
        .fromTo(bar, { scaleX: 0 }, { scaleX: 1 }, 0)
        .fromTo(root.querySelectorAll(".pmedia-view img"), { xPercent: -5 }, { xPercent: 5 }, 0);

      const cards = Array.from(root.querySelectorAll<HTMLElement>(".pcard"));
      const onFocus = (i: number) => () => {
        const st = tl.scrollTrigger;
        if (!st) return;
        window.scrollTo({ top: st.start + (st.end - st.start) * (i / Math.max(1, cards.length - 1)) });
      };
      const handlers = cards.map((c, i) => { const h = onFocus(i); c.addEventListener("focusin", h); return [c, h] as const; });
      return () => handlers.forEach(([c, h]) => c.removeEventListener("focusin", h));
    });
    return () => {
      revealObs.disconnect();
      cleanups.forEach((fn) => fn());
      mm.revert();
      ScrollTrigger.refresh();
    };
  }, []);

  return (
    <section id="projects" ref={sectionRef} className="proj">
      <div className="section-header reveal">
        <span className="idx">04 /</span>
        <span>{t("Projects", "Projets")}</span>
        <span className="line" />
        <span>// {t("scroll →", "défiler →")}</span>
      </div>
      <h2 className="section-title reveal">
        {lang === "fr" ? <>Projets<em>.</em></> : <>Projects<em>.</em></>}
      </h2>

      <div className="proj-stage">
      <div className="proj-viewport">
        <div className="proj-track">
          {PROJECTS.map((p, i) => (
            <article className="pcard" key={p.title} tabIndex={0} aria-label={`${p.title}: ${p.headline}`}>
              <div className="pcard-glow" />
              <div className="pcard-top">
                <span>{String(i + 1).padStart(2, "0")}</span>
                <span>{p.tag}</span>
              </div>
              <div className={"pmedia" + (p.art ? " is-art" : "")}>
                <div className="pmedia-bar"><i /><i /><i /><span>{p.host}</span></div>
                {p.shots ? (
                  <button className="pmedia-view" onClick={() => setView({ p: i, i: 0 })} aria-label={`Open ${p.title} screenshots`}>
                    <img src={p.shots[0].src} alt={p.shots[0].alt} loading="lazy" decoding="async" width={1400} height={875} />
                    <span className="pmedia-hint">{p.shots.length > 1 ? `${p.shots.length} ${t("shots", "captures")} ↗` : t("View ↗", "Voir ↗")}</span>
                  </button>
                ) : (
                  <div className={"pmedia-view art-wrap"} aria-hidden="true">
                    {p.art === "ring"
                      ? <div className="art-ring">{[0, 1, 2, 3, 4, 5].map((n) => <b key={n} style={{ "--n": n } as React.CSSProperties} />)}<em>6</em></div>
                      : <div className="art-code"><span>{"{ }"}</span><i /></div>}
                  </div>
                )}
              </div>
              <h3 className="pcard-headline">{p.headline}</h3>
              <p className="pcard-line">{p.line}</p>
              <div className="pcard-chips">
                {p.chips.map((c) => <span key={c}>{c}</span>)}
              </div>
              <div className="pcard-bottom">
                {p.proof && <div className="pcard-proof">{p.proof}</div>}
                <div className="pcard-title">{p.title}</div>
                <div className="pcard-links">
                  {p.links.map((l) => (
                    <a key={l.href} href={l.href} target="_blank" rel="noopener">{l.label} ↗</a>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      <div className="proj-progress"><i /></div>
      </div>

      {view && PROJECTS[view.p].shots && (
        <ProjectViewer
          title={PROJECTS[view.p].title}
          shots={PROJECTS[view.p].shots!}
          index={view.i}
          onIndex={(i) => setView({ p: view.p, i })}
          onClose={() => setView(null)}
        />
      )}
    </section>
  );
};

export default Projects;
