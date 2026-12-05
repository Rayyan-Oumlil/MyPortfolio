import { useEffect, useMemo, useRef, useState } from "react";
import { useLang } from "../context/LanguageContext";
import { gsap, prefersReducedMotion } from "../lib/motion";
import { pauseScroll, scrollToId } from "../lib/scroll";

type Item = { id: string; label: string; hint: string; run: () => void };

const CommandPalette = () => {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);
  const { lang, setLang } = useLang();

  const go = (id: string) => () => scrollToId(id);
  const ext = (href: string) => () => { window.open(href, "_blank", "noopener"); };

  const items: Item[] = useMemo(() => [
    { id: "about", label: "About", hint: "go", run: go("about") },
    { id: "work", label: "Experience", hint: "go", run: go("work") },
    { id: "projects", label: "Projects", hint: "go", run: go("projects") },
    { id: "awards", label: "Competitions", hint: "go", run: go("awards") },
    { id: "skills", label: "Stack & certifications", hint: "go", run: go("skills") },
    { id: "contact", label: "Contact", hint: "go", run: go("contact") },
    { id: "github", label: "GitHub", hint: "open ↗", run: ext("https://github.com/Rayyan-Oumlil") },
    { id: "linkedin", label: "LinkedIn", hint: "open ↗", run: ext("https://www.linkedin.com/in/rayyan-oumlil/") },
    { id: "cv-en", label: "Résumé (EN)", hint: "pdf ↗", run: ext("/Rayyan_Oumlil_Resume_EN.pdf") },
    { id: "cv-fr", label: "CV (FR)", hint: "pdf ↗", run: ext("/Rayyan_Oumlil_CV_FR.pdf") },
    { id: "mail", label: "Email Rayyan", hint: "mailto", run: () => { window.location.href = "mailto:rayyanoumlil@gmail.com"; } },
    { id: "lang", label: lang === "fr" ? "Switch to English" : "Passer en français", hint: "lang", run: () => setLang(lang === "fr" ? "en" : "fr") },
  ], [lang, setLang]);

  const shown = items.filter((i) => i.label.toLowerCase().includes(q.trim().toLowerCase()));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target instanceof Element ? e.target : null;
      const typing = t?.closest("input, textarea, select, [contenteditable]") || (t !== document.body && t?.closest("a, button, [tabindex]"));
      if ((e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        setOpen((o) => !o);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("open-cmdk", onOpen);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("open-cmdk", onOpen); };
  }, []);

  useEffect(() => {
    pauseScroll(open);
    if (!open) {
      returnTo.current?.focus();
      returnTo.current = null;
      return;
    }
    returnTo.current = document.activeElement as HTMLElement | null;
    setQ(""); setSel(0);
    requestAnimationFrame(() => inputRef.current?.focus());
    if (!prefersReducedMotion() && panelRef.current) {
      gsap.fromTo(panelRef.current, { y: 18, scale: 0.97, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: 0.35, ease: "power3.out" });
    }
  }, [open]);

  useEffect(() => { setSel(0); }, [q]);

  const choose = (i: number) => {
    const item = shown[i];
    if (!item) return;
    setOpen(false);
    setTimeout(item.run, 60);
  };

  const onInputKey = (e: React.KeyboardEvent) => {
    if (e.key === "Tab") { e.preventDefault(); return; }
    if (e.key === "ArrowDown") { e.preventDefault(); setSel((s) => Math.min(s + 1, shown.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setSel((s) => Math.max(s - 1, 0)); }
    else if (e.key === "Enter") { e.preventDefault(); choose(sel); }
  };

  return (
    <>
      {open && (
        <div className="cmdk-overlay" onMouseDown={() => setOpen(false)}>
          <div className="cmdk" ref={panelRef} onMouseDown={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Command palette">
            <input
              ref={inputRef}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={onInputKey}
              placeholder="Type a command or search…"
              aria-label="Search commands"
              role="combobox"
              aria-expanded="true"
              aria-controls="cmdk-list"
              aria-activedescendant={shown[sel] ? `cmdk-${shown[sel].id}` : undefined}
              spellCheck={false}
            />
            <ul id="cmdk-list" role="listbox" aria-label="Commands" data-lenis-prevent>
              {shown.map((it, i) => (
                <li
                  key={it.id}
                  id={`cmdk-${it.id}`}
                  role="option"
                  aria-selected={i === sel}
                  className={i === sel ? "on" : ""}
                  onMouseEnter={() => setSel(i)}
                  onClick={() => choose(i)}
                >
                  <span>{it.label}</span>
                  <small>{it.hint}</small>
                </li>
              ))}
              {shown.length === 0 && <li className="empty">No match</li>}
            </ul>
          </div>
        </div>
      )}
    </>
  );
};

export default CommandPalette;
