import { useEffect, useRef } from "react";
import { useLang } from "../context/LanguageContext";
import { gsap, prefersReducedMotion } from "../lib/motion";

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


    return () => { observer.disconnect(); ctx.revert(); };
  }, [lang]);

  // phones show only the first sentence; the rest is hidden by CSS
  const lead = (() => {
    let more = false;
    return LEAD[lang].split(" ").map((w) => { const o = { w, more }; if (/[.!?]$/.test(w)) more = true; return o; });
  })();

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
        {lead.map((o, i) => (
          <span className={"w" + (o.more ? " more" : "")} key={i} aria-hidden="true">{o.w}{" "}</span>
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

      <div className="about-chips reveal">
        <span>Montréal, QC</span>
        <span>EN · FR · ES · AR</span>
      </div>
    </section>
  );
};

export default About;
