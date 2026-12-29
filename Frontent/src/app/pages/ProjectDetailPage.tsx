import { useParams, Link } from "react-router";
import { useProjectDetail } from "../hooks/useProjects";
import { usePublications } from "../hooks/usePublications";
import { sizedImage } from "../../services/images";
import { usePageMeta } from "../hooks/usePageMeta";
import { Badge } from "../components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Github, ExternalLink, ArrowLeft, Database, Cpu, Rocket, Zap, AlertCircle, UserRound, Lightbulb, Code, FileText } from "lucide-react";
import ResultsCharts, { drawableCharts } from "../components/ResultsCharts";

export default function ProjectDetailPage() {
  const { slug } = useParams();
  const { project, loading, isMissing } = useProjectDetail(slug);
  const { data: papers } = usePublications(200, 0);

  usePageMeta(
    project?.title ?? "Project",
    project?.summary,
    { hidden: !project && !loading },
  );

  if (loading && !project) {
    return (
      <div className="min-h-screen pt-8 sm:pt-10 pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 animate-pulse">
          <div className="h-6 w-32 bg-secondary/60 rounded-md mb-8" />
          <div className="w-full h-80 sm:h-96 rounded-lg bg-secondary/40 mb-8 border border-border" />
          <div className="bg-card border border-border rounded-lg p-8 mb-8 space-y-4">
            <div className="h-8 w-2/3 bg-secondary/60 rounded-md" />
            <div className="h-4 w-full bg-secondary/40 rounded-sm" />
            <div className="h-4 w-4/5 bg-secondary/40 rounded-sm" />
          </div>
        </div>
      </div>
    );
  }

  if (!project && !loading) {
    return (
      <div className="min-h-screen pt-8 sm:pt-10 pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center bg-card border border-border rounded-lg">
          <h1 className="text-2xl font-bold font-display text-foreground mb-3">
            {isMissing ? "Project not found" : "The project did not load"}
          </h1>
          <p className="text-sm text-muted-foreground mb-6">
            {isMissing ? "This project does not exist." : "The server may still be starting. Please try again in a minute."}
          </p>
          <Link
            to="/#projects"
            className="inline-flex items-center gap-2 px-4 py-2 bg-primary-fill text-primary-foreground font-semibold rounded-md text-sm"
          >
            ← Return to Projects
          </Link>
        </div>
      </div>
    );
  }

  const role: string | null = project.role ?? null;
  // The paper may have been deleted.
  const paperSlug = papers.find((paper) => paper.slug === project.paperSlug)?.slug;
  const techStack: string[] = Array.isArray(project.techStack) ? project.techStack.filter(Boolean) : [];
  const metrics: any[] = Array.isArray(project.metrics) ? project.metrics.filter(Boolean) : [];
  const optimizations: string[] = Array.isArray(project.optimization) ? project.optimization.filter(Boolean) : [];
  const challenges: string[] = Array.isArray(project.challenges) ? project.challenges.filter(Boolean) : [];
  const learnings: string[] = Array.isArray(project.learnings) ? project.learnings.filter(Boolean) : [];
  const apiDocs: any[] = Array.isArray(project.apiDocs) ? project.apiDocs.filter(Boolean) : [];
  const charts = drawableCharts(Array.isArray(project.resultsVisualization) ? project.resultsVisualization : []);

  const datasetName = project.dataset?.name && project.dataset.name !== "N/A" ? project.dataset.name : null;
  const datasetSize = project.dataset?.size && project.dataset.size !== "N/A" && project.dataset.size !== "Data unavailable" ? project.dataset.size : null;
  const datasetSource = project.dataset?.source && project.dataset.source !== "N/A" ? project.dataset.source : null;
  const datasetPreprocessing: string[] = Array.isArray(project.dataset?.preprocessing)
    ? project.dataset.preprocessing.filter(Boolean)
    : [];
  const hasDataset = Boolean(datasetName || datasetSize || datasetSource || datasetPreprocessing.length > 0);

  const hasModelArchitecture = Boolean(project.model?.architecture);
  const hasModelFramework = Boolean(project.model?.framework);
  const hasModelDetails = Boolean(project.model?.details);
  const hasSystemArchitecture = Boolean(project.systemArchitecture);
  const hasModel = hasModelArchitecture || hasModelFramework || hasModelDetails || hasSystemArchitecture;

  // A text such as "Render", or an object with a platform.
  const deployment = String(project.deployment?.platform ?? (typeof project.deployment === "string" ? project.deployment : "")).trim();
  const deploymentPlatform = deployment && deployment !== "N/A" ? deployment : null;
  const hasDeployment = Boolean(deploymentPlatform);
  const hasMetrics = metrics.length > 0;
  const hasOptimization = optimizations.length > 0;
  const hasSidebar = hasMetrics || hasDeployment || hasOptimization;

  const hasChallenges = challenges.length > 0;
  const hasLearnings = learnings.length > 0;

  return (
    <div className="min-h-screen pt-8 sm:pt-10 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link
          to="/#projects"
          className="inline-flex items-center gap-2 min-h-7 text-sm font-medium text-muted-foreground hover:text-primary transition-colors mb-7 group"
        >
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
          <span>Back to Projects</span>
        </Link>

        {/* Hero Media Banner */}
        {project.imageUrl && (
          <div className="w-full aspect-[17/10] sm:aspect-[5/2] rounded-lg overflow-hidden mb-8 border border-border bg-secondary/30">
            <img
              src={sizedImage(project.imageUrl, 1280)}
              alt={project.title}
              width={1280}
              height={512}
              {...{ fetchpriority: "high" /* React 18 knows only this spelling */ }}
              decoding="async"
              onError={(e) => {
                (e.currentTarget.parentElement as HTMLElement | null)?.style.setProperty('display', 'none');
              }}
              className="w-full h-full object-cover object-[50%_30%]"
            />
          </div>
        )}

        {/* Header Hero Section */}
        <div className="bg-card border border-border rounded-lg p-6 sm:p-8 mb-8 shadow-xs">
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6 mb-6">
            <div className="flex-1 min-w-0">
              <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-md bg-primary/5 border border-primary/20 text-xs font-mono text-primary mb-3">
                <Cpu size={12} />
                <span>Project</span>
              </div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-display text-foreground tracking-tight mb-3">
                {project.title}
              </h1>
              {project.summary && (
                <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-3xl">
                  {project.summary}
                </p>
              )}
            </div>

            {(project.githubUrl || project.liveDemoUrl || paperSlug) && (
              <div className="flex flex-wrap gap-2.5 shrink-0">
                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-border bg-secondary/50 text-foreground hover:bg-secondary hover:border-border-active text-sm font-semibold transition-all"
                  >
                    <Github size={16} />
                    <span>GitHub Repository</span>
                  </a>
                )}
                {project.liveDemoUrl && (
                  <a
                    href={project.liveDemoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-primary/30 bg-primary/5 text-primary hover:bg-primary/10 text-sm font-semibold transition-all"
                  >
                    <ExternalLink size={16} />
                    <span>Live demo</span>
                  </a>
                )}
                {paperSlug && (
                  <Link
                    to={`/publications/${paperSlug}`}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-border bg-secondary/50 text-foreground hover:bg-secondary hover:border-border-active text-sm font-semibold transition-all"
                  >
                    <FileText size={16} />
                    <span>Related paper</span>
                  </Link>
                )}
              </div>
            )}
          </div>

          {techStack.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-4 border-t border-border/60">
              {techStack.map((tech: string) => (
                <Badge key={tech} variant="default" className="text-xs">
                  {tech}
                </Badge>
              ))}
            </div>
          )}
        </div>

        {/* 2-Column or 1-Column Technical Layout */}
        <div className={`grid grid-cols-1 ${hasSidebar ? "lg:grid-cols-12" : ""} gap-8 items-start`}>
          {/* Main Column */}
          <div className={`${hasSidebar ? "lg:col-span-8" : "lg:col-span-12"} space-y-6`}>
            {/* Problem Statement */}
            {project.problemStatement && (
              <Card className="bg-card border-border shadow-xs">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-foreground font-display text-lg">
                    <AlertCircle className="text-amber-400 size-5" />
                    <span>Problem</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground leading-relaxed text-sm sm:text-base text-left">
                    {project.problemStatement}
                  </p>
                </CardContent>
              </Card>
            )}

            {role && (
              <Card className="bg-card border-border shadow-xs">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-foreground font-display text-lg">
                    <UserRound className="text-primary size-5" />
                    <span>My role</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground leading-relaxed text-sm sm:text-base text-left">{role}</p>
                </CardContent>
              </Card>
            )}

            {/* Dataset Details */}
            {hasDataset && (
              <Card className="bg-card border-border shadow-xs">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-foreground font-display text-lg">
                    <Database className="text-primary size-5" />
                    <span>Dataset and preprocessing</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {(datasetName || datasetSize || datasetSource) && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {datasetName && (
                        <div className="p-3 rounded-md bg-secondary/40 border border-border">
                          <p className="text-xs font-mono uppercase text-muted-foreground mb-1">Name</p>
                          <p className="text-sm font-medium text-foreground">{datasetName}</p>
                        </div>
                      )}
                      {datasetSize && (
                        <div className="p-3 rounded-md bg-secondary/40 border border-border">
                          <p className="text-xs font-mono uppercase text-muted-foreground mb-1">Scale</p>
                          <p className="text-sm font-medium text-foreground">{datasetSize}</p>
                        </div>
                      )}
                      {datasetSource && (
                        <div className="p-3 rounded-md bg-secondary/40 border border-border">
                          <p className="text-xs font-mono uppercase text-muted-foreground mb-1">Origin</p>
                          <p className="text-sm font-medium text-foreground">{datasetSource}</p>
                        </div>
                      )}
                    </div>
                  )}

                  {datasetPreprocessing.length > 0 && (
                    <div>
                      <p className="text-xs font-mono uppercase tracking-wider text-muted-foreground mb-2">
                        Preprocessing
                      </p>
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono text-muted-foreground">
                        {datasetPreprocessing.map((step: string, idx: number) => (
                          <li key={idx} className="flex items-center gap-2 p-2 rounded-md bg-secondary/30 border border-border">
                            <span className="size-1.5 rounded-full bg-primary" />
                            <span>{step}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Model & Architecture Flow */}
            {hasModel && (
              <Card className="bg-card border-border shadow-xs overflow-hidden">
                <CardHeader>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <CardTitle className="flex items-center gap-2 text-foreground font-display text-lg">
                      <Cpu className="text-indigo-400 size-5" />
                      <span>Model and system</span>
                    </CardTitle>
                    {hasModelFramework && (
                      <Badge variant="default" className="text-xs">
                        {project.model.framework}
                      </Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Dedicated Architecture Backbone Showcase */}
                  {hasModelArchitecture && (
                    <div className="rounded-lg p-4 sm:p-5 bg-secondary/30 border border-border space-y-2">
                      <div className="flex items-center gap-2">
                        <Cpu className="text-primary size-4 shrink-0" />
                        <span className="text-xs font-mono font-semibold uppercase tracking-wider text-muted-foreground">
                          Model architecture
                        </span>
                      </div>
                      <p className="text-sm sm:text-base font-semibold text-foreground font-display leading-snug break-words">
                        {project.model.architecture}
                      </p>
                    </div>
                  )}

                  {hasModelDetails && (
                    <p className="text-muted-foreground leading-relaxed text-sm text-left">
                      {project.model.details}
                    </p>
                  )}

                  {/* Architecture text, as stored for this project */}
                  {project.systemArchitecture && (
                    <div>
                      <div className="mb-2">
                        <span className="text-xs font-mono text-muted-foreground uppercase tracking-wider">
                          How it works
                        </span>
                      </div>
                      <div className="bg-background border border-border p-4 rounded-lg overflow-x-auto">
                        <pre className="font-mono text-xs text-muted-foreground leading-relaxed whitespace-pre-wrap">
                          {project.systemArchitecture}
                        </pre>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {charts.length > 0 && (
              <Card className="bg-card border-border shadow-xs">
                <CardHeader>
                  <CardTitle className="text-foreground font-display text-lg">Results</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResultsCharts charts={charts} />
                </CardContent>
              </Card>
            )}

            {/* API Documentation */}
            {apiDocs.length > 0 && (
              <Card className="bg-card border-border shadow-xs">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-foreground font-display text-lg">
                    <Code className="text-primary size-5" />
                    <span>API endpoints</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {apiDocs.map((api: any, idx: number) => (
                      <div key={idx} className="border border-border bg-secondary/30 rounded-md p-3.5">
                        <div className="flex flex-wrap items-center gap-2.5 mb-1.5">
                          {api.method && (
                            <Badge variant="default" className="text-xs font-mono">
                              {api.method}
                            </Badge>
                          )}
                          {api.endpoint && (
                            <code className="text-xs font-mono bg-background border border-border px-2 py-0.5 rounded-sm text-foreground">
                              {api.endpoint}
                            </code>
                          )}
                        </div>
                        {api.description && (
                          <p className="text-muted-foreground text-xs leading-relaxed">{api.description}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar Column */}
          {hasSidebar && (
            <div className="lg:col-span-4 space-y-6">
              {/* Key Metrics */}
              {hasMetrics && (
                <Card className="bg-card border-border shadow-xs">
                  <CardHeader>
                    <CardTitle className="text-foreground font-display text-base">Results</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {metrics.map((metric: any, idx: number) => (
                        <div key={idx} className="flex items-center justify-between p-2.5 rounded-md bg-secondary/30 border border-border">
                          <span className="text-xs text-muted-foreground">{metric.name}</span>
                          <span className="text-xs font-mono font-bold text-primary">{metric.value}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Deployment & DevOps */}
              {hasDeployment && (
                <Card className="bg-card border-border shadow-xs">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-foreground font-display text-base">
                      <Rocket className="text-emerald-400 size-4" />
                      <span>Deployment</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="rounded-md border border-border bg-secondary/30 p-3.5">
                      <p className="text-xs uppercase tracking-wider font-mono text-muted-foreground mb-1.5">Hosted on</p>
                      <p className="text-sm font-medium text-foreground">{deploymentPlatform}</p>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Optimization */}
              {hasOptimization && (
                <Card className="bg-card border-border shadow-xs">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-foreground font-display text-base">
                      <Zap className="text-amber-400 size-4" />
                      <span>Optimization</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2.5">
                      {optimizations.map((opt: string, idx: number) => (
                        <li key={idx} className="flex items-start gap-2 text-xs text-muted-foreground">
                          <span className="text-emerald-400 mt-0.5 font-bold">✓</span>
                          <span className="leading-relaxed">{opt}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}
            </div>
          )}
        </div>

        {/* Bottom Challenges & Learnings Grid */}
        {(hasChallenges || hasLearnings) && (
          <div className={`mt-8 grid gap-6 ${hasChallenges && hasLearnings ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1"}`}>
            {hasChallenges && (
              <Card className="bg-card border-border shadow-xs">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-foreground font-display text-base">
                    <AlertCircle className="text-amber-400 size-4" />
                    <span>What was hard</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-xs sm:text-sm text-muted-foreground">
                    {challenges.map((challenge: string, idx: number) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-amber-400 mt-0.5">•</span>
                        <span className="leading-relaxed">{challenge}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            {hasLearnings && (
              <Card className="bg-card border-border shadow-xs">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-foreground font-display text-base">
                    <Lightbulb className="text-primary size-4" />
                    <span>What I learned</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-xs sm:text-sm text-muted-foreground">
                    {learnings.map((learning: string, idx: number) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-primary mt-0.5">→</span>
                        <span className="leading-relaxed">{learning}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
