import { useEffect, useRef } from "react";
import { useLang } from "../context/LanguageContext";
import StackPit from "./StackPit";
import CertDeck from "./CertDeck";
import { CERTS } from "../lib/certs";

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

      <div className="reveal">
        <StackPit />
      </div>

      <div className="section-header reveal" style={{ marginTop: 96 }}>
        <span>{t("Certifications", "Certifications")}</span>
        <span className="line" />
        <span>// {CERTS.length}</span>
      </div>
      <div className="reveal">
        <CertDeck />
      </div>
    </section>
  );
};

export default Skills;
