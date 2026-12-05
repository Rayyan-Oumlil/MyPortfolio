import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { gsap, prefersReducedMotion } from "../lib/motion";
import { pauseScroll } from "../lib/scroll";

export interface Shot { src: string; alt: string }

/** Full-screen gallery for a project's screenshots. Esc closes, arrows page. */
const ProjectViewer = ({
  title, shots, index, onIndex, onClose,
}: { title: string; shots: Shot[]; index: number; onIndex: (i: number) => void; onClose: () => void }) => {
  const root = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const prev = useRef<Element | null>(null);

  useEffect(() => {
    prev.current = document.activeElement;
    pauseScroll(true);
    closeBtn.current?.focus();
    if (!prefersReducedMotion() && root.current) {
      gsap.fromTo(root.current, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: "power2.out" });
      gsap.fromTo(root.current.querySelector(".pv-frame"), { scale: 0.92, y: 24 }, { scale: 1, y: 0, duration: 0.6, ease: "expo.out" });
    }
    return () => { pauseScroll(false); (prev.current as HTMLElement | null)?.focus?.(); };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") onIndex((index + 1) % shots.length);
      else if (e.key === "ArrowLeft") onIndex((index - 1 + shots.length) % shots.length);
      else if (e.key === "Tab") {
        const f = root.current?.querySelectorAll<HTMLElement>("button");
        if (!f || !f.length) return;
        const first = f[0]; const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, shots.length, onIndex, onClose]);

  // swipe on touch
  const x0 = useRef(0);
  const shot = shots[index];

  return createPortal(
    <div
      className="pv"
      ref={root}
      role="dialog"
      aria-modal="true"
      aria-label={`${title} screenshots`}
      onClick={(e) => { if (e.target === e.currentTarget || (e.target as HTMLElement).classList.contains("pv-stage")) onClose(); }}
      onTouchStart={(e) => { x0.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        const dx = e.changedTouches[0].clientX - x0.current;
        if (Math.abs(dx) > 50 && shots.length > 1) onIndex((index + (dx < 0 ? 1 : -1) + shots.length) % shots.length);
      }}
    >
      <div className="pv-top">
        <span className="pv-title">{title}</span>
        <span className="pv-count">{index + 1} / {shots.length}</span>
        <button ref={closeBtn} className="pv-close" onClick={onClose} aria-label="Close">✕</button>
      </div>
      <div className="pv-stage">
        <div className="pv-frame">
          <img key={shot.src} src={shot.src} alt={shot.alt} />
        </div>
      </div>
      <div className="pv-bottom">
        <span>{shot.alt}</span>
        {shots.length > 1 && (
          <span className="pv-nav">
            <button onClick={() => onIndex((index - 1 + shots.length) % shots.length)} aria-label="Previous">←</button>
            <button onClick={() => onIndex((index + 1) % shots.length)} aria-label="Next">→</button>
          </span>
        )}
      </div>
    </div>,
    document.body
  );
};

export default ProjectViewer;
