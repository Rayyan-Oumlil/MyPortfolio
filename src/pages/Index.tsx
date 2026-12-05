import { useEffect } from "react";
import { LanguageProvider } from "../context/LanguageContext";
import Navigation from "../components/Navigation";
import Hero from "../components/Hero";
import About from "../components/About";
import Experience from "../components/Experience";
import Projects from "../components/Projects";
import Results from "../components/Results";
import { initScroll } from "../lib/scroll";
import { ScrollTrigger } from "../lib/motion";
import Skills from "../components/Skills";
import Contact from "../components/Contact";
import CommandPalette from "../components/CommandPalette";
import MobileDock from "../components/MobileDock";
import ScrollProgress from "../components/ScrollProgress";
import Footer from "../components/Footer";

const Index = () => {
  useEffect(() => {
    // Dot-grid parallax on scroll
    const bgGrid = document.getElementById("bgGrid");
    const onScroll = () => {
      if (bgGrid) bgGrid.style.transform = `translate3d(0, ${(window.scrollY * 0.15) % 32}px, 0)`;
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    const stopScroll = initScroll();

    // keep pinned / triggered positions correct when fonts load or layout above them changes
    let tm = 0;
    const refresh = () => { clearTimeout(tm); tm = window.setTimeout(() => ScrollTrigger.refresh(), 150); };
    document.fonts?.ready.then(refresh);
    const main = document.querySelector("main");
    const ro = main ? new ResizeObserver(refresh) : null;
    if (main && ro) ro.observe(main);

    // Global reveal observer
    const revealObserver = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("in"); revealObserver.unobserve(e.target); }
      }),
      { threshold: 0.12 }
    );
    document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

    return () => {
      window.removeEventListener("scroll", onScroll);
        revealObserver.disconnect();
      stopScroll();
      ro?.disconnect();
      clearTimeout(tm);
    };
  }, []);

  return (
    <LanguageProvider>
      <div style={{ background: "var(--bg)", minHeight: "100vh", width: "100%" }}>
        <div className="bg-grid" id="bgGrid" />
        <div className="bg-noise" />
        <div className="vignette" />

        <a className="skip-link" href="#about">Skip to content</a>
        <Navigation />

        <main>
          <Hero />
          <About />
          <Experience />
          <Projects />
          <Results />
          <Skills />
          <Contact />
        </main>

        <CommandPalette />
        <MobileDock />
        <ScrollProgress />
        <Footer />
      </div>
    </LanguageProvider>
  );
};

export default Index;
