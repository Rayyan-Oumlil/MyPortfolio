import { useEffect, useRef } from "react";
import { useLang } from "../context/LanguageContext";
import { gsap, ScrollTrigger, prefersReducedMotion } from "../lib/motion";

const PROJECTS: {
  tag: string;
  headline: string;
  line: string;
  chips: string[];
  proof?: string;
  title: string;
  links: { label: string; href: string }[];
}[] = [
  {
    tag: "B2B · Open source · Solo",
    title: "OpenProxyAI",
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
    headline: "Compiles LLM agents into code",
    line: "Repeated tool-call traces become guarded Python, with fallback to the agent when something drifts.",
    chips: ["Write-ahead journal", "Blocked 12/12 bad writes"],
    proof: "~24% fewer tokens on Claude Haiku",
    links: [{ label: "GitHub", href: "https://github.com/Rayyan-Oumlil/agent-jit" }],
  },
  {
    tag: "Datathon 2026 · Co-built",
    title: "Smart Finance Hub",
    headline: "An AI investor that can't invent numbers",
    line: "An orchestrator plus seven subagents. Every figure comes from tested code, and replies with unsourced numbers are rejected.",
    chips: ["Bedrock Guardrail", "Undoable actions"],
    proof: "PolyFinances Datathon finalist",
    links: [{ label: "GitHub", href: "https://github.com/Rayyan-Oumlil/Datathon2026-Next-Smart-Finance-Hub" }],
  },
  {
    tag: "C++ · Quant",
    title: "RiskEngine-CPP",
    headline: "Options pricing & risk in C++",
    line: "Black-Scholes, binomial and Monte Carlo, with VaR and stress tests on the 2008 and 2020 crashes.",
    chips: ["Greeks", "Race-free under ThreadSanitizer"],
    proof: "3.67× speedup on 4 cores",
    links: [{ label: "GitHub", href: "https://github.com/Rayyan-Oumlil/RiskEngine-CPP" }],
  },
  {
    tag: "Datathon 2025",
    title: "ReguAI",
    headline: "From regulation to portfolio impact",
    line: "Reads global regulations and scores their effect on S&P 500 firms.",
    chips: ["RAG", "LegalBERT", "AWS Bedrock"],
    proof: "PolyFinances Datathon finalist",
    links: [{ label: "GitHub", href: "https://github.com/Rayyan-Oumlil/ReguAI" }],
  },
  {
    tag: "Hackathon · MILA",
    title: "CareCircle",
    headline: "Six agents for mental-health first responders",
    line: "Early detection, assessment and referral for students in distress.",
    chips: ["CrewAI", "Multi-agent"],
    proof: "3rd place, Hackathon Santé Numérique",
    links: [{ label: "GitHub", href: "https://github.com/Rayyan-Oumlil/CareCircle" }],
  },
  {
    tag: "Multi-agent",
    title: "CustoFlow",
    headline: "Support that answers in seconds",
    line: "Five agents handle routing, memory and ticketing for customer queries.",
    chips: ["Google ADK", "FAISS"],
    proof: "80%+ of queries automated",
    links: [
      { label: "Live", href: "https://custo-flow.vercel.app" },
      { label: "GitHub", href: "https://github.com/Rayyan-Oumlil/CustoFlow" },
    ],
  },
];

const Projects = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const { lang, t } = useLang();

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
      const track = root.querySelector<HTMLElement>(".proj-track")!;
      const bar = root.querySelector<HTMLElement>(".proj-progress i")!;
      const distance = () => Math.max(0, track.scrollWidth - window.innerWidth + 80);
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: root,
          pin: true,
          scrub: 0.6,
          start: "top top",
          end: () => "+=" + distance(),
          invalidateOnRefresh: true,
        },
      })
        .to(track, { x: () => -distance() }, 0)
        .fromTo(bar, { scaleX: 0 }, { scaleX: 1 }, 0);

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

      <div className="proj-viewport">
        <div className="proj-track">
          {PROJECTS.map((p, i) => (
            <article className="pcard" key={p.title} tabIndex={0} aria-label={`${p.title}: ${p.headline}`}>
              <div className="pcard-glow" />
              <div className="pcard-top">
                <span>{String(i + 1).padStart(2, "0")}</span>
                <span>{p.tag}</span>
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
    </section>
  );
};

export default Projects;
