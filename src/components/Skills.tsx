import { useEffect, useRef } from "react";
import { useLang } from "../context/LanguageContext";
import StackPit from "./StackPit";
import CertDeck from "./CertDeck";

const Skills = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const { lang, t } = useLang();

  useEffect(() => {
    const els = sectionRef.current?.querySelectorAll(".reveal");
    if (!els) return;
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("in"); observer.unobserve(e.target); }
      }),
      { threshold: 0.12 }
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <section id="skills" ref={sectionRef}>
      <div className="section-header reveal">
        <span className="idx">06 /</span>
        <span>Stack</span>
        <span className="line" />
        <span>// {t("41 tools", "41 outils")}</span>
      </div>
      <h2 className="section-title reveal">
        {lang === "fr" ? <>Stack technique<em>.</em></> : <>Technical stack<em>.</em></>}
      </h2>
      <p className="section-sub reveal">
        {lang === "fr"
          ? "Les outils que j'utilise, regroupés par catégorie. Choisissez une catégorie pour la mettre en évidence, ou attrapez et lancez les pastilles."
          : "The tools I work with, grouped by category. Pick a category to highlight it, or grab and throw the pills around."}
      </p>

      <div className="reveal">
        <StackPit />
      </div>

      <div className="section-header reveal" style={{ marginTop: 96 }}>
        <span>{t("Certifications", "Certifications")}</span>
        <span className="line" />
        <span>// 7</span>
      </div>
      <div className="reveal">
        <CertDeck />
      </div>
    </section>
  );
};

export default Skills;
