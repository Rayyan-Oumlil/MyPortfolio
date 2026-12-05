import { useEffect, useRef } from "react";
import { useLang } from "../context/LanguageContext";
import { gsap, ScrollTrigger, countUp, prefersReducedMotion } from "../lib/motion";

const STATS = [
  { to: 4, suffix: "th", en: "of 22 universities at CS Games 2026", fr: "sur 22 universités aux CS Games 2026" },
  { to: 7, prefix: "Top ", en: "of 150+ teams at PolyAI Code ML", fr: "sur 150+ équipes au PolyAI Code ML" },
  { to: 400, suffix: "ms", en: "p95 geo-query latency on RoutIA, down from 1.8s", fr: "latence p95 des requêtes géo sur RoutIA, contre 1,8 s" },
  { to: 2000, suffix: "+", en: "external users on RoutIA's 5 microservices", fr: "utilisateurs externes sur les 5 microservices de RoutIA" },
];

const NOW_CARDS = [
  {
    k: { en: "Working", fr: "Travaille" },
    a: "National Bank of Canada",
    b: { en: "Full-Stack Software Engineer Intern", fr: "Stagiaire développeur full-stack" },
  },
  {
    k: { en: "Building", fr: "Construit" },
    a: "OpenProxyAI · agent-jit",
    b: { en: "Open-source LLM gateway and agent compiler", fr: "Passerelle LLM et compilateur d'agents open source" },
  },
  {
    k: { en: "Studying", fr: "Étudie" },
    a: "Université de Montréal",
    b: { en: "B.Sc. Computer Science, April 2027", fr: "B.Sc. informatique, avril 2027" },
  },
];

const LEAD = {
  en: "I'm a computer science student at Université de Montréal and a full-stack software engineer intern at National Bank of Canada. I build AI agents and the platforms around them, from enterprise gateways to hackathon prototypes.",
  fr: "Je suis étudiant en informatique à l'Université de Montréal et stagiaire développeur full-stack à la Banque Nationale du Canada. Je construis des agents IA et les plateformes autour, des passerelles d'entreprise aux prototypes de hackathon.",
};

const About = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const leadRef = useRef<HTMLParagraphElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);
  const { lang, t } = useLang();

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
      // words light up as you scroll through the paragraph
      const words = leadRef.current?.querySelectorAll<HTMLElement>(".w");
      if (words && !prefersReducedMotion()) {
        gsap.fromTo(
          words,
          { opacity: 0.16 },
          {
            opacity: 1,
            ease: "none",
            stagger: 0.08,
            scrollTrigger: { trigger: leadRef.current, start: "top 82%", end: "bottom 50%", scrub: 0.4 },
          }
        );
      }
    }, root);

    const st = statsRef.current
      ? ScrollTrigger.create({ trigger: statsRef.current, start: "top 85%", once: true, onEnter: () => countUp(statsRef.current!) })
      : null;

    return () => { observer.disconnect(); ctx.revert(); st?.kill(); };
  }, [lang]);

  const lead = LEAD[lang].split(" ");

  return (
    <section id="about" ref={sectionRef}>
      <div className="section-header reveal">
        <span className="idx">02 /</span>
        <span>{t("About", "À propos")}</span>
        <span className="line" />
        <span>// {t("who", "qui")}</span>
      </div>
      <h2 className="section-title reveal">{t("About me", "À propos")}<em>.</em></h2>

      <p className="about-lead about-lead--solo" ref={leadRef} aria-label={LEAD[lang]}>
        {lead.map((w, i) => (
          <span className="w" key={i} aria-hidden="true">{w}{" "}</span>
        ))}
      </p>

      <div className="now-grid reveal">
        {NOW_CARDS.map((c) => (
          <div className="now-card" key={c.a}>
            <div className="now-k">{c.k[lang]}</div>
            <div className="now-a">{c.a}</div>
            <div className="now-b">{c.b[lang]}</div>
          </div>
        ))}
      </div>

      <div className="stats reveal" ref={statsRef}>
        {STATS.map((s) => (
          <div className="stat" key={s.en}>
            <div className="stat-num" data-to={s.to} data-dec={0} data-prefix={s.prefix ?? ""} data-suffix={s.suffix ?? ""}>0</div>
            <div className="stat-lbl">{lang === "fr" ? s.fr : s.en}</div>
          </div>
        ))}
      </div>

      <div className="about-chips reveal">
        <span>Montréal, QC</span>
        <span>EN · FR · ES · AR</span>
      </div>
    </section>
  );
};

export default About;
