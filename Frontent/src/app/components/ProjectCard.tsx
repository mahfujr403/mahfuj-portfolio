import { useState, useRef, useEffect } from "react";
import { Link } from "react-router";
import { Github, ExternalLink, ArrowRight } from "lucide-react";
import { Badge } from "./ui/badge";
import { useQueryClient } from "@tanstack/react-query";
import { getProjectBySlug } from "../../services/projectsApi";

interface ProjectCardProps {
  project: any;
  featured?: boolean;
  orientation?: "horizontal" | "vertical";
}

interface ProjectDescriptor {
  label: string;
  value: string;
  detail?: string;
}

function getProjectEngineeringDescriptors(project: any): {
  badgeDescriptor: string;
  highlights: ProjectDescriptor[];
  steps?: { title: string; detail: string }[];
} {
  const slug = (project?.slug || "").toLowerCase();

  if (slug === "oncovision-ai" || project?.tag === "featured") {
    return {
      badgeDescriptor: "Multi-Model Ensemble",
      highlights: [
        {
          label: "System Focus",
          value: "5-Class Histopathology Classification",
          detail: "Research prototype, not clinically validated",
        },
        {
          label: "Architecture",
          value: "Multi-Model Ensemble Inference",
          detail: "MobileNetV2, DenseNet121 & ResNet50 Fusion",
        },
      ],
      steps: [
        { title: "Upload", detail: "JPEG, PNG or TIFF, up to 10 MB" },
        { title: "Tissue check", detail: "Refuses images unlike stained tissue" },
        { title: "Models", detail: "Each one scores the five classes" },
        { title: "Weighted result", detail: "Low scores give \"unknown\"" },
      ],
    };
  }

  if (slug === "fish-disease" || slug.includes("fish")) {
    return {
      badgeDescriptor: "Feature Fusion · TFLite",
      highlights: [
        {
          label: "System Scope",
          value: "Multi-Class Fish Disease Classification",
          detail: "Seven classes, from fish photos",
        },
        {
          label: "Architecture",
          value: "ResNet50 + EfficientNetV2-B0 Fusion",
          detail: "TFLite inference with Cloudinary image pipeline",
        },
      ],
    };
  }

  const fallbackArch = project?.model?.architecture || project?.architecture || "Deep Learning Architecture";
  const fallbackFocus = project?.tag ? `${project.tag} Platform` : "Applied Machine Learning";

  return {
    badgeDescriptor: typeof fallbackArch === "string" ? fallbackArch.split(" ")[0] : "System",
    highlights: [
      {
        label: "System Scope",
        value: fallbackFocus,
      },
      {
        label: "Architecture",
        value: typeof fallbackArch === "string" ? fallbackArch : "Web application",
      },
    ],
  };
}

export default function ProjectCard({ project, featured = false, orientation = "vertical" }: ProjectCardProps) {
  const queryClient = useQueryClient();
  const isFeatured = featured || project.tag === "featured";
  const techList: string[] = project.techStack ?? [];
  const descriptors = getProjectEngineeringDescriptors(project);

  const containerRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const [visibleCount, setVisibleCount] = useState<number>(3);
  const [isExpanded, setIsExpanded] = useState<boolean>(false);

  useEffect(() => {
    const container = containerRef.current;
    const measure = measureRef.current;
    if (!container || !measure || techList.length === 0) return;

    const calculateFit = () => {
      const containerWidth = container.offsetWidth;
      if (containerWidth <= 0) return;

      const children = Array.from(measure.children) as HTMLElement[];
      if (children.length === 0) return;

      const gap = 8;
      const moreBadgeWidth = 80;
      let totalWidth = 0;
      let fitCount = 0;

      for (let i = 0; i < children.length; i++) {
        const itemWidth = children[i].offsetWidth;
        const widthIfAdded = totalWidth + (i > 0 ? gap : 0) + itemWidth;

        if (i === children.length - 1 && widthIfAdded <= containerWidth) {
          fitCount = children.length;
          break;
        }

        if (widthIfAdded + gap + moreBadgeWidth <= containerWidth) {
          totalWidth = widthIfAdded;
          fitCount = i + 1;
        } else {
          break;
        }
      }

      setVisibleCount(Math.max(1, fitCount));
    };

    calculateFit();

    const observer = new ResizeObserver(() => {
      calculateFit();
    });
    observer.observe(container);

    return () => observer.disconnect();
  }, [techList]);

  const prefetchProject = () => {
    if (project?.slug) {
      queryClient.prefetchQuery({
        queryKey: ["project", project.slug],
        queryFn: () => getProjectBySlug(project.slug),
        staleTime: 5 * 60 * 1000,
      });
    }
  };

  const getTagLabel = () => {
    if (isFeatured) return "Featured System";
    if (project.tag && project.tag !== "Other" && project.tag !== "other") return project.tag;
    return "Deep Learning";
  };

  // 1. Featured Architectural Composition (Wide editorial format)
  if (isFeatured) {
    return (
      <div
        onMouseEnter={prefetchProject}
        className="rounded-[12px] border border-border bg-[#111620] overflow-hidden transition-all duration-200 hover:border-border-active shadow-xs group"
      >
        {/* Media / Case Study Banner */}
        {project.imageUrl && (
          <Link
            to={`/projects/${project.slug}`}
            className="relative w-full aspect-[16/9] sm:aspect-[21/9] lg:aspect-[2.5/1] overflow-hidden bg-[#0E121A] border-b border-border/80 block group/img"
          >
            <img
              src={project.imageUrl}
              alt={project.title}
              width={1280}
              height={512}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover object-top group-hover/img:scale-[1.01] transition-transform duration-300"
            />

            {/* Architecture Category Badge */}
            <div className="absolute top-4 left-4 z-10">
              <div className="inline-flex items-center px-2.5 py-1 rounded-[4px] text-xs font-mono bg-[#0B0E14]/90 border border-border text-foreground/80 font-medium select-none">
                <span>Featured project</span>
              </div>
            </div>

            {/* High-Value Architecture Badge (Replacing accuracy percentage) */}
            <div className="absolute top-4 right-4 z-10 inline-flex items-center px-2.5 py-1 rounded-[4px] text-xs font-mono bg-[#0B0E14]/90 border border-border text-foreground/90 font-medium select-none">
              <span>{descriptors.badgeDescriptor}</span>
            </div>
          </Link>
        )}

        {/* Full-width rows, so no column can leave an empty area next to a longer one */}
        <div className="p-6 sm:p-8 lg:p-10 space-y-6 sm:space-y-8">
          {/* Row 1: title, summary and facts beside the stack */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
            <div className="lg:col-span-7">
              <Link
                to={`/projects/${project.slug}`}
                className="block mb-3 group/title"
              >
                <h3 className="text-2xl sm:text-3xl font-bold font-display text-foreground group-hover/title:text-primary transition-colors leading-tight">
                  {project.title}
                </h3>
              </Link>

              <p className="text-muted-foreground text-sm sm:text-base leading-relaxed max-w-xl">
                {project.summary}
              </p>

              <dl className="mt-5 sm:mt-6 grid grid-cols-2 gap-4 sm:gap-6">
                {descriptors.highlights.map((item) => (
                  <div key={item.label}>
                    <dt className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground mb-1">
                      {item.label}
                    </dt>
                    <dd className="text-[13px] sm:text-sm font-semibold text-foreground font-display leading-snug">
                      {item.value}
                      {item.detail && (
                        <span className="hidden sm:block text-xs text-muted-foreground mt-1 font-sans font-normal leading-relaxed">
                          {item.detail}
                        </span>
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="lg:col-span-5 lg:border-l lg:border-border/60 lg:pl-8">
              <h4 className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-3 select-none">
                Technologies &amp; Frameworks
              </h4>
              {/* Hidden copy, used to count how many badges fit on one line */}
              <div
                ref={measureRef}
                aria-hidden="true"
                className="fixed -left-[9999px] top-0 pointer-events-none opacity-0 flex gap-2"
              >
                {techList.map((tech: string) => (
                  <div key={tech} className="px-2.5 py-1 text-[11px] font-mono border whitespace-nowrap">
                    {tech}
                  </div>
                ))}
              </div>

              {/* Phones show one line and a button for the rest. Wider screens show everything */}
              <div ref={containerRef} className="flex flex-wrap gap-2">
                {techList.map((tech: string, index) => (
                  <Badge
                    key={tech}
                    variant="default"
                    className={`text-[11px] sm:text-xs font-mono py-1 px-2.5 bg-[#18202E] border-border text-foreground/90 font-normal ${
                      !isExpanded && index >= visibleCount ? "hidden md:inline-flex" : ""
                    }`}
                  >
                    {tech}
                  </Badge>
                ))}

                {techList.length > visibleCount && (
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    onClick={() => setIsExpanded(!isExpanded)}
                    className="md:hidden relative after:absolute after:-inset-y-2.5 after:inset-x-0 flex items-center rounded-md border border-primary/40 px-2.5 py-1 text-[11px] font-mono text-primary select-none focus-visible:outline-none focus-visible:ring-primary/40 focus-visible:ring-[2px]"
                  >
                    {isExpanded ? "− less" : `+${techList.length - visibleCount} more`}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Row 2: how it works, as a slim timeline. Left out on phones to keep the card short */}
          {descriptors.steps && (
            <ol aria-label="From image to answer" className="hidden md:grid grid-cols-4">
              {descriptors.steps.map((step, index) => (
                <li key={step.title} className="relative pr-5">
                  {index < descriptors.steps!.length - 1 && (
                    <span aria-hidden="true" className="absolute left-0 right-0 top-[5px] h-px bg-border-active" />
                  )}
                  <span
                    aria-hidden="true"
                    className="relative block size-[11px] rounded-full border-2 border-primary bg-[#111620]"
                  />
                  <p className="mt-2.5 text-sm font-semibold text-foreground font-display leading-5">{step.title}</p>
                  <p className="text-xs text-muted-foreground leading-relaxed">{step.detail}</p>
                </li>
              ))}
            </ol>
          )}

          {/* Row 3: actions */}
        <div className="flex items-center justify-between gap-2 sm:gap-3 pt-4 border-t border-border/60">
          <div className="flex items-center gap-2 sm:gap-3">
            {project.liveDemoUrl && (
              <a
                href={project.liveDemoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-1.5 sm:py-2 bg-primary text-primary-foreground text-[11px] sm:text-sm font-semibold rounded-md hover:bg-primary-hover active:scale-[0.99] transition-colors shadow-xs select-none focus-visible:outline-none focus-visible:ring-primary/40 focus-visible:ring-[2px]"
              >
                <ExternalLink size={13} />
                <span>Live Demo</span>
              </a>
            )}

            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-1.5 sm:py-2 bg-secondary text-foreground border border-border text-[11px] sm:text-sm font-medium rounded-md hover:bg-secondary/80 hover:border-border-active active:scale-[0.99] transition-colors select-none focus-visible:outline-none focus-visible:ring-primary/40 focus-visible:ring-[2px]"
              >
                <Github size={13} />
                <span>GitHub</span>
              </a>
            )}
          </div>

          <Link
            to={`/projects/${project.slug}`}
            className="inline-flex items-center gap-1 sm:gap-1.5 text-[11px] sm:text-sm font-medium text-muted-foreground hover:text-foreground transition-colors shrink-0 group/btn select-none focus-visible:outline-none focus-visible:ring-primary/40 focus-visible:ring-[2px] rounded-sm py-1"
          >
            <span>View Details</span>
            <ArrowRight size={13} className="group-hover/btn:translate-x-0.5 transition-transform" />
          </Link>
        </div>
        </div>
      </div>
    );
  }

  // 2. Secondary Editorial Project Card
  const isHorizontal = orientation === "horizontal";

  return (
    <div
      onMouseEnter={prefetchProject}
      className={
        isHorizontal
          ? "grid grid-cols-1 lg:grid-cols-12 rounded-[10px] border border-border bg-[#111620] overflow-hidden transition-all duration-200 hover:border-border-active shadow-xs group"
          : "h-full flex flex-col rounded-[10px] border border-border bg-[#111620] overflow-hidden transition-all duration-200 hover:border-border-active shadow-xs group"
      }
    >
      {/* Media Preview Section */}
      {project.imageUrl && (
        <Link
          to={`/projects/${project.slug}`}
          className={
            isHorizontal
              ? "lg:col-span-5 relative w-full aspect-[16/10] lg:aspect-auto lg:h-full overflow-hidden bg-[#0E121A] border-b lg:border-b-0 lg:border-r border-border/80 block group/img min-h-[240px]"
              : "relative w-full aspect-[16/10] overflow-hidden bg-[#0E121A] border-b border-border/80 block group/img"
          }
        >
          <img
            src={project.imageUrl}
            alt={project.title}
            width={640}
            height={400}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover group-hover/img:scale-[1.02] transition-transform duration-300"
          />

          {/* System Tag */}
          <div className="absolute top-3 left-3 z-10">
            <div className="inline-flex items-center px-2 py-0.5 rounded-[4px] text-xs font-mono bg-[#0B0E14]/90 border border-border text-muted-foreground font-medium select-none">
              <span>{getTagLabel()}</span>
            </div>
          </div>

          {/* Architecture Descriptor Badge (Replacing accuracy percentage) */}
          <div className="absolute top-3 right-3 z-10 inline-flex items-center px-2 py-0.5 rounded-[4px] text-xs font-mono bg-[#0B0E14]/90 border border-border text-foreground/90 font-medium select-none">
            <span>{descriptors.badgeDescriptor}</span>
          </div>
        </Link>
      )}

      {/* Specifications Body */}
      <div className={isHorizontal ? "lg:col-span-7 p-6 sm:p-7 flex flex-col justify-between" : "p-6 flex-1 flex flex-col justify-between"}>
        <div>
          {/* Title */}
          <Link
            to={`/projects/${project.slug}`}
            className="block mb-2 group/title"
          >
            <h3 className="text-lg sm:text-xl font-bold font-display text-foreground group-hover/title:text-primary transition-colors leading-snug line-clamp-2">
              {project.title}
            </h3>
          </Link>

          {/* Summary narrative */}
          <p className="text-muted-foreground text-sm leading-relaxed mb-4 text-left line-clamp-2 sm:line-clamp-3">
            {project.summary}
          </p>
        </div>

        <div>
          {/* High-Value Engineering Highlights */}
          <div className="mb-4 pt-3 border-t border-border/60 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-left">
            {descriptors.highlights.map((item) => (
              <div key={item.label} className="min-w-0">
                <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground/80 block">
                  {item.label}
                </span>
                <span className="text-xs font-semibold text-foreground font-display truncate block mt-0.5">
                  {item.value}
                </span>
              </div>
            ))}
          </div>

          {/* Tech Stack Strip */}
          <div className="mb-5 pt-3 border-t border-border/60">
            {/* Hidden measuring container */}
            <div
              ref={measureRef}
              aria-hidden="true"
              className="fixed -left-[9999px] top-0 pointer-events-none opacity-0 flex gap-2"
            >
              {techList.map((tech: string) => (
                <div
                  key={tech}
                  className="px-2.5 py-0.5 text-xs font-mono border whitespace-nowrap"
                >
                  {tech}
                </div>
              ))}
            </div>

            {/* Dynamic Tech Stack Badges with ResizeObserver calculation */}
            <div
              ref={containerRef}
              className={`flex items-center gap-1.5 transition-all duration-200 ${
                isExpanded ? "flex-wrap" : "overflow-hidden"
              }`}
            >
              {(isExpanded ? techList : techList.slice(0, visibleCount)).map((tech: string) => (
                <Badge
                  key={tech}
                  variant="default"
                  className="shrink-0 text-[11px]"
                >
                  {tech}
                </Badge>
              ))}

              {!isExpanded && techList.length > visibleCount && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setIsExpanded(true);
                  }}
                  title={techList.slice(visibleCount).join(", ")}
                  className="bg-secondary hover:bg-muted text-muted-foreground hover:text-foreground border border-border text-[11px] font-mono rounded-md px-2 py-0.5 shrink-0 transition-colors cursor-pointer select-none"
                >
                  +{techList.length - visibleCount} more
                </button>
              )}

              {isExpanded && techList.length > visibleCount && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setIsExpanded(false);
                  }}
                  className="bg-secondary hover:bg-muted text-primary border border-primary/30 text-[11px] font-mono rounded-md px-2 py-0.5 shrink-0 transition-colors cursor-pointer select-none"
                >
                  - less
                </button>
              )}
            </div>
          </div>

          {/* Action Bar with approved hierarchy: Primary (Live Demo), Secondary (GitHub), Text link (View Details) */}
          <div className="flex items-center gap-2 pt-3 border-t border-border/60">
            {project.liveDemoUrl && (
              <a
                href={project.liveDemoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-primary text-primary-foreground hover:bg-primary-hover text-xs font-semibold transition-colors select-none focus-visible:outline-none focus-visible:ring-primary/40 focus-visible:ring-[2px]"
              >
                <ExternalLink size={13} />
                <span>Live Demo</span>
              </a>
            )}

            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-border bg-secondary text-foreground hover:bg-secondary/80 hover:border-border-active text-xs font-medium transition-colors select-none focus-visible:outline-none focus-visible:ring-primary/40 focus-visible:ring-[2px]"
              >
                <Github size={13} />
                <span>GitHub</span>
              </a>
            )}

            <Link
              to={`/projects/${project.slug}`}
              className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors ml-auto group/btn select-none py-1 focus-visible:outline-none focus-visible:ring-primary/40 focus-visible:ring-[2px] rounded-sm"
            >
              <span>View Details</span>
              <ArrowRight size={13} className="group-hover/btn:translate-x-0.5 transition-transform" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}