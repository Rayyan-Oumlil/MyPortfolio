import { useEffect, useRef } from "react";
import { useLang } from "../context/LanguageContext";
import { gsap, prefersReducedMotion } from "../lib/motion";

const Contact = () => {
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

    // Magnetic email button: it leans toward the cursor
    const btn = sectionRef.current?.querySelector<HTMLElement>(".email-btn");
    let off = () => {};
    if (btn && window.matchMedia("(hover: hover)").matches && !prefersReducedMotion()) {
      const qx = gsap.quickTo(btn, "x", { duration: 0.6, ease: "elastic.out(1, 0.5)" });
      const qy = gsap.quickTo(btn, "y", { duration: 0.6, ease: "elastic.out(1, 0.5)" });
      const move = (e: MouseEvent) => {
        const r = btn.getBoundingClientRect();
        qx((e.clientX - (r.left + r.width / 2)) * 0.25);
        qy((e.clientY - (r.top + r.height / 2)) * 0.45);
      };
      const leave = () => { qx(0); qy(0); };
      btn.addEventListener("mousemove", move);
      btn.addEventListener("mouseleave", leave);
      off = () => { btn.removeEventListener("mousemove", move); btn.removeEventListener("mouseleave", leave); };
    }
    return () => { observer.disconnect(); off(); };
  }, []);

  return (
    <section className="contact-section" id="contact" ref={sectionRef}>
      <div
        className="section-header reveal"
        style={{ justifyContent: "center", maxWidth: 600, margin: "0 auto 40px" }}
      >
        <span className="idx">07 /</span>
        <span>Contact</span>
        <span className="line" />
      </div>

      <h2 className="reveal">
        {lang === "fr"
          ? <><em>Construisons</em><br />ensemble.</>
          : <>Let's <em>build</em><br />something.</>
        }
      </h2>

      <a className="email-btn reveal" href="mailto:rayyanoumlil@gmail.com">
        rayyanoumlil@gmail.com
        <span className="arrow">↗</span>
      </a>

      <div className="contact-links reveal">
        <a href="https://github.com/Rayyan-Oumlil" target="_blank" rel="noopener">GitHub</a>
        <a href="https://www.linkedin.com/in/rayyan-oumlil/" target="_blank" rel="noopener">LinkedIn</a>
        <a href="/Rayyan_Oumlil_Resume_EN.pdf" target="_blank" rel="noopener">{lang === "fr" ? "CV (EN)" : "Résumé"}</a>
        <a href="/Rayyan_Oumlil_CV_FR.pdf" target="_blank" rel="noopener">{lang === "fr" ? "CV (FR)" : "Résumé (FR)"}</a>
        <a href="tel:+14384930288">+1 438 493 0288</a>
      </div>
    </section>
  );
};

export default Contact;
