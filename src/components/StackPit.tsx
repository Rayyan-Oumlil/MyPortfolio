import { useEffect, useMemo, useRef, useState } from "react";
import type MatterNS from "matter-js";
import { ScrollTrigger, prefersReducedMotion } from "../lib/motion";

export const STACK_GROUPS = [
  { key: "lang", label: "Languages", tags: ["Python", "Java", "C++", "TypeScript", "JavaScript", "SQL", "Go"] },
  { key: "back", label: "Backend", tags: ["Spring Boot", "FastAPI", "Node.js", "WebSocket", "Microservices", "GraphQL", "gRPC"] },
  { key: "front", label: "Frontend", tags: ["React", "Next.js", "Flutter", "Angular"] },
  { key: "ai", label: "AI / ML", tags: ["PyTorch", "LangChain", "LangGraph", "Google ADK", "Strands Agents", "CrewAI", "AWS Bedrock", "FAISS", "LegalBERT", "scikit-learn"] },
  { key: "cloud", label: "Cloud / DevOps", tags: ["AWS", "Docker", "Kubernetes", "GitHub Actions", "Argo CD", "CI/CD", "Azure"] },
  { key: "data", label: "Data", tags: ["PostgreSQL", "MySQL", "MongoDB", "Redis", "DynamoDB", "Supabase"] },
];

type Mode = "idle" | "live" | "static";
type PillBody = MatterNS.Body & { _el: HTMLElement; _w: number; _h: number };

/**
 * Every tool is a physical object (Matter.js, loaded on demand). They fall into
 * a pit when it scrolls into view; drag and throw them. Click a category to
 * light it up. Touch / coarse pointers and reduced-motion get a plain list.
 */
const StackPit = () => {
  const pitRef = useRef<HTMLDivElement>(null);
  const [focus, setFocus] = useState<string | null>(null);
  const [mode, setMode] = useState<Mode>("idle");

  const pills = useMemo(
    () => STACK_GROUPS.flatMap((g) => g.tags.map((tag) => ({ tag, group: g.key }))),
    []
  );

  useEffect(() => {
    const pit = pitRef.current;
    if (!pit) return;
    const physical =
      window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 700px)").matches && !prefersReducedMotion();
    if (!physical) { setMode("static"); setFocus((f) => f ?? "lang"); return; }

    const els = Array.from(pit.querySelectorAll<HTMLElement>(".pill"));
    let M: typeof MatterNS | null = null;
    let engine: MatterNS.Engine | null = null;
    let runner: MatterNS.Runner | null = null;
    let mouse: MatterNS.Mouse | null = null;
    let winMouseUp: ((e: MouseEvent) => void) | null = null;
    let started = false;
    let disposed = false;
    let raf = 0;

    const build = () => {
      if (!M || disposed) return;
      const { Engine, Runner, Bodies, Composite, Events, Mouse, MouseConstraint, Body } = M;
      const W = pit.clientWidth;
      const H = pit.clientHeight;
      engine = Engine.create({ gravity: { x: 0, y: 1.1, scale: 0.0022 } });
      const wall = (x: number, y: number, w: number, h: number) => Bodies.rectangle(x, y, w, h, { isStatic: true });
      Composite.add(engine.world, [
        wall(W / 2, H + 30, W + 200, 60),
        wall(-30, H / 2 - 400, 60, H + 1000),
        wall(W + 30, H / 2 - 400, 60, H + 1000),
      ]);

      const bodies = els.map((el, i) => {
        const w = el.offsetWidth;
        const h = el.offsetHeight;
        const b = Bodies.rectangle(60 + Math.random() * (W - 120), -60 - i * 16, w, h, {
          chamfer: { radius: h / 2 },
          restitution: 0.35,
          friction: 0.35,
          frictionAir: 0.008,
          angle: (Math.random() - 0.5) * 0.3,
        }) as PillBody;
        // heavy rotational inertia: pills tumble a little but settle upright and readable
        Body.setInertia(b, b.inertia * 14);
        b._el = el; b._w = w; b._h = h;
        return b;
      });
      Composite.add(engine.world, bodies);

      mouse = Mouse.create(pit);
      // Matter calls preventDefault on wheel/touch, which would block page scrolling over the pit
      const m = mouse as unknown as Record<string, EventListener> & { element: HTMLElement };
      ["mousewheel", "DOMMouseScroll", "wheel"].forEach((t) => m.element.removeEventListener(t, m.mousewheel));
      ["touchstart", "touchmove", "touchend"].forEach((t) => m.element.removeEventListener(t, m[t === "touchmove" ? "mousemove" : t === "touchstart" ? "mousedown" : "mouseup"]));
      // releasing outside the pit must still drop the pill
      winMouseUp = (e) => m.mouseup(e);
      window.addEventListener("mouseup", winMouseUp);

      const mc = MouseConstraint.create(engine, { mouse, constraint: { stiffness: 0.18, damping: 0.1 } });
      Composite.add(engine.world, mc);

      Events.on(engine, "afterUpdate", () => {
        bodies.forEach((b) => {
          b._el.style.transform = `translate(${b.position.x - b._w / 2}px, ${b.position.y - b._h / 2}px) rotate(${b.angle}rad)`;
        });
      });

      runner = Runner.create();
      Runner.run(runner, engine);
    };

    const teardown = () => {
      if (!M) return;
      if (runner) M.Runner.stop(runner);
      if (engine) { M.Events.off(engine, undefined as unknown as string); M.Composite.clear(engine.world, false); M.Engine.clear(engine); }
      if (mouse) {
        const m = mouse as unknown as Record<string, EventListener> & { element: HTMLElement };
        ["mousemove", "mousedown", "mouseup"].forEach((t) => m.element.removeEventListener(t, m[t]));
      }
      if (winMouseUp) window.removeEventListener("mouseup", winMouseUp);
      runner = null; engine = null; mouse = null; winMouseUp = null;
    };

    const st = ScrollTrigger.create({
      trigger: pit,
      start: "top 75%",
      once: true,
      onEnter: async () => {
        started = true;
        M = (await import("matter-js")).default;
        if (disposed) return;
        setMode("live");
        build();
      },
    });

    // pause the simulation while the pit is off-screen
    const vis = new IntersectionObserver(([e]) => { if (runner) runner.enabled = e.isIntersecting; }, { threshold: 0 });
    vis.observe(pit);

    let lastW = pit.clientWidth;
    const ro = new ResizeObserver(() => {
      if (!started || !M || Math.abs(pit.clientWidth - lastW) < 40) return;
      lastW = pit.clientWidth;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => { teardown(); build(); });
    });
    ro.observe(pit);

    return () => {
      disposed = true;
      st.kill(); vis.disconnect(); ro.disconnect(); cancelAnimationFrame(raf);
      teardown();
    };
  }, []);

  const cls = "pit" + (focus ? " has-focus" : "") + (mode === "live" ? " is-live" : mode === "static" ? " is-static" : "");

  return (
    <div className="pit-wrap">
      <div className="pit-filters" role="group" aria-label="Filter by category">
        {STACK_GROUPS.map((g) => (
          <button
            key={g.key}
            className={focus === g.key ? "on" : ""}
            data-g={g.key}
            aria-pressed={focus === g.key}
            onClick={() => setFocus((f) => (mode === "static" ? g.key : f === g.key ? null : g.key))}
          >
            {g.label}
          </button>
        ))}
      </div>
      <div className={cls} ref={pitRef}>
        {pills.map((p) => (
          <span key={p.tag} className={"pill" + (focus === p.group ? " lit" : "")} data-g={p.group} hidden={mode === "static" && !!focus && focus !== p.group}>
            {p.tag}
          </span>
        ))}
      </div>
    </div>
  );
};

export default StackPit;
