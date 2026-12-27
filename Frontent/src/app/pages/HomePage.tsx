import Hero from "../components/Hero";
import About from "../components/About";
import Experience from "../components/Experience";
import Skills from "../components/Skills";
import Articles from "../components/Articles";
import Contact from "../components/Contact";
import { useLocation, useNavigationType, useOutletContext } from "react-router";
import { useEffect, useRef } from "react";
import Projects from "../components/Projects";
import Publications from "../components/Publications";
import { usePageMeta } from "../hooks/usePageMeta";
import { moveFocusTo, scrollBehavior } from "../navigation";
import type { LayoutContext } from "../layouts/RootLayout";

// The same text as in index.html.
const HOME_DESCRIPTION =
  "Machine Learning Engineer in Bangladesh. Live computer vision projects built with Python, TensorFlow and FastAPI, and 10 peer-reviewed conference papers.";

export default function HomePage() {
  const location = useLocation();
  const { isFirstPage } = useOutletContext<LayoutContext>();
  // Back and Forward restore the old place, so the section in the address must not win.
  const isReturning = useNavigationType() === "POP" && !isFirstPage;
  const containerRef = useRef<HTMLDivElement>(null);

  usePageMeta("Md. Mahfujur Rahman | Machine Learning Engineer", HOME_DESCRIPTION);

  useEffect(() => {
    document.documentElement.style.scrollBehavior = "";
    if (isReturning) return;

    const target = location.hash.slice(1);
    const section = target ? document.getElementById(target) : null;
    if (section) moveFocusTo(section);
    // A link on this page: the router has scrolled already.
    if (!target || (location.state?.fromHome && !isFirstPage)) return;

    let isCancelled = false;
    let userScrolled = false;

    const stopTracking = () => {
      userScrolled = true;
    };

    window.addEventListener("wheel", stopTracking, { passive: true });
    window.addEventListener("touchmove", stopTracking, { passive: true });

    const scrollToTarget = (smooth = true) => {
      if (isCancelled || userScrolled) return;
      const el = document.getElementById(target);
      if (!el) return;

      const rect = el.getBoundingClientRect();
      if (Math.abs(rect.top - 80) > 15) {
        const targetY = Math.max(0, rect.top + window.scrollY - 80);
        try {
          window.scrollTo({
            top: targetY,
            behavior: smooth ? scrollBehavior() : ("instant" as ScrollBehavior),
          });
        } catch {
          window.scrollTo(0, targetY);
        }
      }
    };

    // Immediate attempt
    scrollToTarget(false);

    // Observe container height changes as async query content loads
    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined" && containerRef.current) {
      resizeObserver = new ResizeObserver(() => {
        window.requestAnimationFrame(() => {
          scrollToTarget(false);
        });
      });
      resizeObserver.observe(containerRef.current);
    }

    // Safety fallback timeouts
    const timeouts = [60, 150, 300, 600, 1000, 1500, 2200].map((delay) =>
      window.setTimeout(() => scrollToTarget(true), delay)
    );

    const stopTimeout = window.setTimeout(() => {
      if (resizeObserver) resizeObserver.disconnect();
    }, 3500);

    return () => {
      isCancelled = true;
      if (resizeObserver) resizeObserver.disconnect();
      timeouts.forEach((id) => window.clearTimeout(id));
      window.clearTimeout(stopTimeout);
      window.removeEventListener("wheel", stopTracking);
      window.removeEventListener("touchmove", stopTracking);
    };
  }, [location.key, location.hash, isReturning]);

  return (
    <div ref={containerRef}>
      <Hero />
      <About />
      <Projects />
      <Experience />
      <Publications />
      <Skills />
      <Articles />
      <Contact />
    </div>
  );
}
