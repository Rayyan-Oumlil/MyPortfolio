import { useEffect, useRef, useState } from "react";
import { useLang } from "../context/LanguageContext";
import { gsap, prefersReducedMotion } from "../lib/motion";
import { pauseScroll, scrollToId } from "../lib/scroll";

const NAV_ITEMS = [
  { id: "about", en: "About", fr: "À propos", n: "02" },
  { id: "work", en: "Experience", fr: "Expérience", n: "03" },
  { id: "projects", en: "Projects", fr: "Projets", n: "04" },
  { id: "awards", en: "Competitions", fr: "Compétitions", n: "05" },
  { id: "skills", en: "Stack", fr: "Stack", n: "06" },
  { id: "contact", en: "Contact", fr: "Contact", n: "07" },
];

const Navigation = () => {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("index");
  const overlayRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);
  const { lang, setLang, t } = useLang();

  useEffect(() => {
    const sections = document.querySelectorAll("main section");
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); }),
      { rootMargin: "-40% 0px -55% 0px" }
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  // open / close animation + scroll lock
  useEffect(() => {
    const el = overlayRef.current;
    if (!el) return;
    pauseScroll(open);
    document.body.style.overflow = open ? "hidden" : "";
    const main = document.querySelector("main");
    if (main) { if (open) main.setAttribute("inert", ""); else main.removeAttribute("inert"); }
    if (open) {
      wasOpen.current = true;
      requestAnimationFrame(() => el.querySelector<HTMLElement>(".menu-link")?.focus());
    } else if (wasOpen.current) {
      wasOpen.current = false;
      btnRef.current?.focus();
    }
    if (prefersReducedMotion()) { el.style.visibility = open ? "visible" : "hidden"; return; }
    if (open) {
      gsap.set(el, { visibility: "visible" });
      gsap.fromTo(el, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 0.7, ease: "expo.inOut" });
      gsap.fromTo(
        el.querySelectorAll(".menu-link, .menu-foot > *"),
        { yPercent: 110, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 0.8, ease: "expo.out", stagger: 0.06, delay: 0.25 }
      );
    } else {
      gsap.to(el, {
        clipPath: "inset(0 0 100% 0)", duration: 0.5, ease: "expo.inOut",
        onComplete: () => { gsap.set(el, { visibility: "hidden" }); },
      });
    }
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const go = (id: string) => {
    setOpen(false);
    setTimeout(() => scrollToId(id), 350);
  };

  return (
    <>
      <nav className="top">
        <a className="brand" href="#index" onClick={(e) => { e.preventDefault(); go("index"); }}>
          <span className="dot" />
          <span>Rayyan Oumlil</span>
        </a>
        <div className="nav-right">
          <div className="lang-toggle">
            <button className={lang === "en" ? "active" : ""} onClick={() => setLang("en")}>EN</button>
            <button className={lang === "fr" ? "active" : ""} onClick={() => setLang("fr")}>FR</button>
          </div>
          <button ref={btnRef} className="menu-btn" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="site-menu">
            <span>{open ? t("Close", "Fermer") : "Menu"}</span>
            <i className={open ? "x" : ""} />
          </button>
        </div>
      </nav>

      <div className="menu" id="site-menu" ref={overlayRef} data-lenis-prevent role="dialog" aria-modal="true" aria-label="Site menu" aria-hidden={!open}>
        <ul>
          {NAV_ITEMS.map((it) => (
            <li key={it.id}>
              <a
                className={"menu-link" + (active === it.id ? " on" : "")}
                href={`#${it.id}`}
                tabIndex={open ? 0 : -1}
                onClick={(e) => { e.preventDefault(); go(it.id); }}
              >
                <small>{it.n}</small>
                <span>{lang === "fr" ? it.fr : it.en}</span>
              </a>
            </li>
          ))}
        </ul>
        <div className="menu-foot">
          <a href="https://github.com/Rayyan-Oumlil" target="_blank" rel="noopener" tabIndex={open ? 0 : -1}>GitHub ↗</a>
          <a href="https://www.linkedin.com/in/rayyan-oumlil/" target="_blank" rel="noopener" tabIndex={open ? 0 : -1}>LinkedIn ↗</a>
          <a href="/Rayyan_Oumlil_Resume_EN.pdf" target="_blank" rel="noopener" tabIndex={open ? 0 : -1}>{t("Résumé", "CV")} ↗</a>
          <button
            tabIndex={open ? 0 : -1}
            onClick={() => { setOpen(false); setTimeout(() => window.dispatchEvent(new Event("open-cmdk")), 400); }}
          >
            {t("Search", "Rechercher")} <kbd>/</kbd>
          </button>
        </div>
      </div>
    </>
  );
};

export default Navigation;
