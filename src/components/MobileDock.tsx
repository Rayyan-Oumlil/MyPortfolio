import { useEffect, useState } from "react";
import { useLang } from "../context/LanguageContext";
import { scrollToId } from "../lib/scroll";

const ITEMS = [
  { id: "about", en: "About", fr: "Profil" },
  { id: "work", en: "Work", fr: "Poste" },
  { id: "projects", en: "Projects", fr: "Projets" },
  { id: "skills", en: "Stack", fr: "Stack" },
  { id: "contact", en: "Contact", fr: "Contact" },
];

/** Thumb-reach navigation, phones only (CSS hides it above 700px). */
const MobileDock = () => {
  const { lang } = useLang();
  const [active, setActive] = useState("");

  useEffect(() => {
    // Track which sections sit under the reading line, so the highlight clears
    // again when the visitor scrolls back up to the hero.
    const inView = new Set<string>();
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => (e.isIntersecting ? inView.add(e.target.id) : inView.delete(e.target.id)));
        const current = ITEMS.filter((i) => inView.has(i.id)).pop();
        setActive(current ? current.id : "");
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    ITEMS.forEach((i) => { const el = document.getElementById(i.id); if (el) obs.observe(el); });
    return () => obs.disconnect();
  }, []);

  return (
    <nav className="dock" aria-label="Quick navigation">
      {ITEMS.map((i) => (
        <button key={i.id} className={active === i.id ? "on" : ""} aria-current={active === i.id ? "true" : undefined} onClick={() => { navigator.vibrate?.(8); scrollToId(i.id); }}>
          <i />
          {lang === "fr" ? i.fr : i.en}
        </button>
      ))}
    </nav>
  );
};

export default MobileDock;
