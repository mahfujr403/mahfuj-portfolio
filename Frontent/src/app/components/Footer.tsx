import { Link } from "react-router";
import { Github, Linkedin, Mail, Phone, ArrowUp, GraduationCap } from "lucide-react";
import { useProfile } from "../hooks/useProfile";
import { scrollToTop, useSectionLinks } from "../navigation";

export default function Footer() {
  const { data: profile = { socialLinks: [] } } = useProfile();
  const { openTop, openSection } = useSectionLinks();

  const otherLinks = [
    { label: "Home", href: "/" },
    { label: "About", href: "/#about" },
    { label: "Projects", href: "/#projects" },
    { label: "Experience", href: "/#experience" },
    { label: "Publications", href: "/publications" },
    { label: "Skills", href: "/#skills" },
    { label: "Writing", href: "/#articles" },
    { label: "Contact", href: "/#contact" },
  ];

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    // A new tab or window opens the address as usual.
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    if (href === "/") openTop();
    else openSection(href.slice(2));
  };

  const socialIcons = {
    github: Github,
    linkedin: Linkedin,
    mail: Mail,
    phone: Phone,
    googleScholar: GraduationCap,
    scholar: GraduationCap,
  };

  return (
    <footer className="relative pt-12 pb-12 border-t border-border-subtle bg-background overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 mb-12">
          {/* Col 1: Bio / Focus */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-2 select-none" aria-hidden="true">
              <span className="size-1.5 rounded-full bg-emerald-500 shrink-0" />
              <span className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
                Available for ML Engineering &amp; Applied AI Roles
              </span>
            </div>
            <p className="font-display font-bold text-xl sm:text-2xl text-foreground tracking-tight">
              {profile.name || "Md. Mahfujur Rahman"}
            </p>
            <p className="text-muted-foreground text-sm max-w-md leading-relaxed">
              {profile.tagline || "Machine Learning Engineer"}
            </p>
            {(profile.email || profile.phone) && (
              <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-muted-foreground pt-1">
                {profile.email && (
                  <a
                    href={`mailto:${profile.email}`}
                    className="inline-flex items-center gap-1.5 min-h-7 hover:text-primary transition-colors"
                  >
                    <Mail size={13} className="text-primary" />
                    {profile.email}
                  </a>
                )}
                {profile.email && profile.phone && <span>/</span>}
                {profile.phone && (
                  <a
                    href={`tel:${profile.phone}`}
                    className="inline-flex items-center gap-1.5 min-h-7 hover:text-primary transition-colors"
                  >
                    <Phone size={13} className="text-primary" />
                    {profile.phone}
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Col 2: Navigation Links (2 Columns) */}
          <div className="md:col-span-4">
            <div className="space-y-3 md:max-w-[240px] md:mx-auto">
              <h2 className="text-xs font-mono uppercase tracking-wider text-foreground font-semibold">
                Navigation
              </h2>
              <ul className="grid grid-cols-2 gap-x-6 gap-y-0 md:gap-y-1">
                {otherLinks.map((link) => (
                  <li key={link.label}>
                    {link.href.startsWith("/#") || link.href === "/" ? (
                      <a
                        href={link.href}
                        onClick={(e) => handleNavClick(e, link.href)}
                        className="text-muted-foreground hover:text-foreground text-sm transition-colors inline-flex items-center min-h-7 cursor-pointer"
                      >
                        {link.label}
                      </a>
                    ) : (
                      <Link
                        to={link.href}
                        className="text-muted-foreground hover:text-foreground text-sm transition-colors inline-flex items-center min-h-7"
                      >
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Col 3: Network & Research Handles */}
          <div className="md:col-span-3 space-y-3">
            <h2 className="text-xs font-mono uppercase tracking-wider text-foreground font-semibold">
              Profiles
            </h2>
            <div className="flex flex-wrap gap-2">
              {(profile.socialLinks ?? []).map((social: any) => {
                const Icon = socialIcons[social.icon as keyof typeof socialIcons];
                return Icon ? (
                  <a
                    key={social.platform}
                    href={social.url}
                    target={social.platform !== "Email" && social.platform !== "Phone" ? "_blank" : undefined}
                    rel={social.platform !== "Email" && social.platform !== "Phone" ? "noopener noreferrer" : undefined}
                    className="inline-flex items-center justify-center size-11 md:size-10 bg-card border border-border rounded-md text-muted-foreground hover:text-foreground hover:border-border-active hover:bg-secondary transition-colors"
                    aria-label={social.platform}
                  >
                    <Icon size={16} />
                  </a>
                ) : null;
              })}
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 border-t border-border/60 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <p className="text-muted-foreground text-xs font-mono">
            &copy; {new Date().getFullYear()} {profile.name || "Md. Mahfujur Rahman"}. All rights reserved.
          </p>

          <button
            onClick={scrollToTop}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-border bg-secondary/40 text-muted-foreground hover:text-foreground hover:border-border-active text-xs font-medium transition-all cursor-pointer"
          >
            <ArrowUp size={13} />
            Back to Top
          </button>
        </div>
      </div>
    </footer>
  );
}
