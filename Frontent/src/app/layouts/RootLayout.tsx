import { Outlet, ScrollRestoration, useLocation, useNavigationType } from "react-router";
import { useEffect, useRef } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { moveFocusTo } from "../navigation";

// Places are kept for one visit only. Without this, an address opened later in the
// same tab would start at the place where another page was left.
const SCROLL_STORAGE = "scroll-places";
try {
  sessionStorage.removeItem(SCROLL_STORAGE);
} catch {
  // Storage is blocked, so there is nothing to clear.
}

export interface LayoutContext {
  /** True until the visitor moves to another address on the site. */
  isFirstPage: boolean;
}

export default function RootLayout() {
  const location = useLocation();
  const firstLocation = useRef(location);
  const context: LayoutContext = { isFirstPage: location === firstLocation.current };

  const navigationType = useNavigationType();
  const main = useRef<HTMLElement>(null);

  // Screen readers read the heading of a new page, and the Tab key starts there.
  useEffect(() => {
    if (context.isFirstPage || navigationType === "POP" || location.hash) return;
    const giveUp = performance.now() + 3000;
    let frame = 0;
    const findHeading = () => {
      const heading = main.current?.querySelector("h1");
      if (heading) moveFocusTo(heading);
      else if (performance.now() < giveUp) frame = requestAnimationFrame(findHeading);
    };
    findHeading();
    return () => cancelAnimationFrame(frame);
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden isolate">
      {/* New pages open at the top. Back and Forward return to the old place. */}
      <ScrollRestoration storageKey={SCROLL_STORAGE} />

      <a
        href="#main"
        onClick={(event) => {
          event.preventDefault();
          if (main.current) moveFocusTo(main.current);
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-4 focus:z-[60] focus:px-4 focus:py-2 focus:rounded-md focus:bg-card focus:text-foreground focus:text-sm"
      >
        Skip to content
      </a>

      {/* Fixed navbar (z-50) */}
      <Navbar />

      {/* Content (z-10) */}
      <div className="relative z-10 flex flex-col min-h-screen">
        <main ref={main} id="main" className="flex-1 pt-16">
          <Outlet context={context} />
        </main>
        <Footer />
      </div>
    </div>
  );
}
