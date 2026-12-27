import { useLocation, useNavigate } from "react-router";

export function scrollBehavior(): ScrollBehavior {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
}

export function scrollToTop() {
  window.scrollTo({ top: 0, behavior: scrollBehavior() });
}

/** The Tab key goes on from this element, not from the link that was used. */
export function moveFocusTo(element: HTMLElement) {
  element.tabIndex = -1;
  element.focus({ preventScroll: true });
}

/**
 * Opens the top or a section of the home page. Each click is a history entry, so
 * "Back" returns to the place before it.
 */
export function useSectionLinks() {
  const { pathname, hash } = useLocation();
  const navigate = useNavigate();

  const open = (newHash: string) => {
    const isHome = pathname === "/";
    // The router scrolls. On the same page it does so smoothly, and HomePage switches that off again.
    if (isHome) document.documentElement.style.scrollBehavior = scrollBehavior();
    navigate(`/${newHash}`, { replace: isHome && hash === newHash, state: { fromHome: isHome } });
  };

  return { openTop: () => open(""), openSection: (id: string) => open(`#${id}`) };
}
