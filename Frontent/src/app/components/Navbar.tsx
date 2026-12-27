import { useLocation } from "react-router";
import { Menu, X, FileText } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { useProfile } from "../hooks/useProfile";
import { motion } from "motion/react";
import { useQueryClient } from "@tanstack/react-query";
import { listPublications } from "../../services/publicationsApi";
import { useSectionLinks } from "../navigation";

export default function Navbar() {
  const queryClient = useQueryClient();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const { openTop, openSection } = useSectionLinks();
  const menuButton = useRef<HTMLButtonElement>(null);
  const [activeSection, setActiveSection] = useState<string>("home");

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);

      // Scroll-spy active section detection
      if (location.pathname === "/") {
        const sections = [
          { id: "contact", name: "contact" },
          { id: "articles", name: "articles" },
          { id: "skills", name: "skills" },
          { id: "publications", name: "publications" },
          { id: "experience", name: "experience" },
          { id: "projects", name: "projects" },
          { id: "about", name: "about" },
          { id: "hero", name: "home" },
        ];

        const scrollPosition = window.scrollY + 180;
        for (const sec of sections) {
          const el = document.getElementById(sec.id);
          if (el) {
            const top = el.offsetTop;
            const height = el.offsetHeight;
            if (scrollPosition >= top && scrollPosition < top + height) {
              setActiveSection(sec.name);
              break;
            }
          }
        }
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, [location.pathname]);

  // While the menu is open: the page behind it stays still, and Escape closes the menu.
  useEffect(() => {
    if (!isMenuOpen) return;
    const root = document.documentElement;
    const closeWithEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setIsMenuOpen(false);
      menuButton.current?.focus();
    };
    // From this width on, the full menu is shown instead.
    const wide = window.matchMedia("(min-width: 64rem)");
    const closeWhenWide = () => setIsMenuOpen(false);
    root.style.overflow = "hidden";
    document.addEventListener("keydown", closeWithEscape);
    wide.addEventListener("change", closeWhenWide);
    return () => {
      root.style.overflow = "";
      document.removeEventListener("keydown", closeWithEscape);
      wide.removeEventListener("change", closeWhenWide);
    };
  }, [isMenuOpen]);

  const navLinks = [
    { label: "Home", href: "/" },
    { label: "About", href: "/#about" },
    { label: "Projects", href: "/#projects" },
    { label: "Experience", href: "/#experience" },
    { label: "Publications", href: "/#publications" },
    { label: "Skills", href: "/#skills" },
    { label: "Writing", href: "/#articles" },
    { label: "Contact", href: "/#contact" },
  ];

  const isLinkActive = (href: string) => {
    if (href === "/#publications" || href === "/publications") {
      return (
        location.pathname.startsWith("/publications") ||
        (location.pathname === "/" && activeSection === "publications")
      );
    }
    if (location.pathname !== "/") return false;
    if (href === "/") return activeSection === "home";
    const section = href.replace("/#", "");
    return activeSection === section;
  };

  const { data: profile = { name: "", resumeUrl: "", socialLinks: [] } } = useProfile();

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    // A new tab or window opens the address as usual.
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    setIsMenuOpen(false);
    // The page can scroll again before the link scrolls it.
    document.documentElement.style.overflow = "";
    if (href === "/") openTop();
    else openSection(href.slice(2));
  };

  const prefetchPublications = () => {
    queryClient.prefetchQuery({
      queryKey: ["publications", 200, 0],
      queryFn: () => listPublications(200, 0),
      staleTime: 5 * 60 * 1000,
    });
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 bg-background border-b transition-colors duration-150 ${
        scrolled ? "border-border shadow-xs" : "border-border-subtle"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Typographically clean brand / name */}
          <a
            href="/"
            className="flex items-center gap-2 group cursor-pointer rounded-sm py-1 min-h-11 whitespace-nowrap"
            onClick={(e) => handleNavClick(e, "/")}
          >
            <span className="font-display font-bold text-base sm:text-lg tracking-tight text-foreground group-hover:text-primary transition-colors">
              {profile?.name || "Md. Mahfujur Rahman"}
            </span>
          </a>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center h-full gap-7" aria-label="Main Navigation">
            {navLinks.map((link) => {
              const active = isLinkActive(link.href);
              const linkClasses = `text-sm transition-colors duration-150 relative h-16 flex items-center cursor-pointer font-medium rounded-sm ${
                active ? "text-foreground font-semibold" : "text-muted-foreground hover:text-foreground"
              }`;

              return (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={(e) => handleNavClick(e, link.href)}
                  onMouseEnter={() => {
                    if (link.href.includes("publications")) prefetchPublications();
                  }}
                  aria-current={active ? "true" : undefined}
                  className={linkClasses}
                >
                  {link.label}
                  {active && (
                    <motion.span
                      layoutId="activeNavIndicator"
                      className="absolute bottom-0 left-0 right-0 h-[2px] bg-primary"
                      transition={{ type: "spring", stiffness: 450, damping: 35 }}
                    />
                  )}
                </a>
              );
            })}

            {/* Restrained Resume Button */}
            {profile?.resumeUrl && (<a
              href={profile.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 h-8 px-3.5 bg-secondary text-foreground border border-border text-xs font-medium rounded-md hover:bg-secondary/80 hover:border-border-active transition-colors duration-150 cursor-pointer select-none"
            >
              <FileText className="size-3.5 text-muted-foreground" />
              <span>Resume</span>
            </a>)}
          </nav>

          {/* Mobile menu trigger */}
          <button
            className="lg:hidden p-2 min-h-[44px] min-w-[44px] flex items-center justify-center text-muted-foreground hover:text-foreground rounded-md hover:bg-secondary transition-colors"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMenuOpen}
            aria-controls="phone-menu"
            ref={menuButton}
          >
            {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {/* Mobile Navigation Dropdown */}
        {isMenuOpen && (
          <nav
            id="phone-menu"
            aria-label="Main Navigation"
            className="lg:hidden max-h-[calc(100dvh-4.5rem)] overflow-y-auto py-4 border-t border-border bg-card px-2 mb-2 rounded-b-md"
          >
            <div className="flex flex-col gap-1">
              {navLinks.map((link) => {
                const active = isLinkActive(link.href);
                const mobileClasses = `px-3 min-h-[44px] flex items-center text-sm font-medium transition-colors cursor-pointer rounded-sm ${
                  active
                    ? "text-foreground font-semibold border-l-2 border-primary bg-secondary/60 pl-3"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary/40"
                }`;

                return (
                  <a
                    key={link.label}
                    href={link.href}
                    onClick={(e) => handleNavClick(e, link.href)}
                    aria-current={active ? "true" : undefined}
                    className={mobileClasses}
                  >
                    {link.label}
                  </a>
                );
              })}

              {profile?.resumeUrl && (<a
                href={profile.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setIsMenuOpen(false)}
                className="mt-2 flex items-center justify-center gap-2 min-h-[44px] px-4 bg-primary-fill text-primary-foreground font-medium rounded-md text-sm cursor-pointer hover:bg-primary-hover transition-colors"
              >
                <FileText className="size-4" />
                <span>Open Resume</span>
              </a>)}
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}