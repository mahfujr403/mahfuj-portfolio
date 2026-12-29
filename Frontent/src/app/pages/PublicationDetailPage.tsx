import { useParams, Link } from "react-router";
import { Badge } from "../components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { ExternalLink, ArrowLeft, ArrowRight, Database, Beaker, TrendingUp, Rocket, AlertCircle, Lightbulb, Award, Camera, BookOpen, FolderGit2 } from "lucide-react";
import AuthorNames from "../components/AuthorNames";
import CiteDialog from "../components/CiteDialog";
import ImageButton from "../components/ImageButton";
import ResultsCharts, { drawableCharts } from "../components/ResultsCharts";
import { ownerPosition } from "../../services/authors";
import { usePublicationDetail } from "../hooks/usePublications";
import { useProjects } from "../hooks/useProjects";
import { usePageMeta } from "../hooks/usePageMeta";
import { safeHtml } from "../../services/safeHtml";

export default function PublicationDetailPage() {
  const { slug } = useParams();
  const { publication, previousPublication, nextPublication, loading, isMissing } = usePublicationDetail(slug);
  const { data: projects = [] } = useProjects();

  usePageMeta(
    publication?.title ?? "Publication",
    publication?.tldr || publication?.contributionSummary,
    { hidden: !publication && !loading },
  );

  if (loading && !publication) {
    return (
      <div className="min-h-screen pt-8 sm:pt-10 pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 animate-pulse">
          <div className="h-6 w-36 bg-secondary/60 rounded-md mb-8" />
          <div className="bg-card border border-border rounded-lg p-8 mb-8 space-y-6">
            <div className="flex gap-2.5">
              <div className="h-6 w-24 bg-secondary/70 rounded-md" />
              <div className="h-6 w-32 bg-secondary/50 rounded-md" />
            </div>
            <div className="h-10 w-3/4 bg-secondary/60 rounded-md" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="h-14 bg-secondary/40 rounded-md" />
              <div className="h-14 bg-secondary/40 rounded-md" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!publication) {
    return (
      <div className="min-h-screen pt-8 sm:pt-10 pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center bg-card border border-border rounded-lg">
          <h1 className="text-2xl font-bold font-display text-foreground mb-3">
            {isMissing ? "Publication not found" : "The publication did not load"}
          </h1>
          <p className="text-sm text-muted-foreground mb-6">
            {isMissing ? "This publication does not exist." : "The server may still be starting. Please try again in a minute."}
          </p>
          <Link
            to="/publications"
            className="inline-flex items-center gap-2 px-4 py-2 bg-primary-fill text-primary-foreground font-semibold rounded-md text-sm"
          >
            ← Return to Publications
          </Link>
        </div>
      </div>
    );
  }

  const publicationDomain = publication.domain?.trim() || "";
  const authors: string[] = Array.isArray(publication.authors) ? publication.authors.filter(Boolean) : [];
  const eventPhotos: string[] = Array.isArray(publication.eventPhotos) ? publication.eventPhotos.filter(Boolean) : [];
  const experiments: string[] = Array.isArray(publication.experiments) ? publication.experiments.filter(Boolean) : [];
  const challenges: string[] = Array.isArray(publication.challenges) ? publication.challenges.filter(Boolean) : [];
  const insights: string[] = Array.isArray(publication.insights) ? publication.insights.filter(Boolean) : [];
  const keyResults: string[] = Array.isArray(publication.keyResults) ? publication.keyResults.filter(Boolean) : [];
  const charts = drawableCharts(publication.resultsVisualization ?? []);
  const position = ownerPosition(authors);
  const datasets: any[] = Array.isArray(publication.datasets) ? publication.datasets.filter(Boolean) : [];

  const projectSlug: string | undefined = projects.find((project) => project.paperSlug === publication.slug)?.slug;

  const hasKeyResults = keyResults.length > 0;
  const hasCitation = Boolean(
    publication.doiUrl || publication.type || publicationDomain || publication.year
  );
  const hasSidebar = hasKeyResults || hasCitation;
  const hasChallenges = challenges.length > 0;
  const hasInsights = insights.length > 0;
  const hasHeaderMeta = Boolean(publication.venue || publication.publisher || authors.length > 0);

  return (
    <>
      <div className="min-h-screen pt-8 sm:pt-10 pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            to="/publications"
            className="inline-flex items-center gap-2 min-h-7 text-sm font-medium text-muted-foreground hover:text-primary transition-colors mb-7 group"
          >
            <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
            <span>Back to Publications</span>
          </Link>

          {/* Header Metadata Card */}
          <div className="bg-card border border-border rounded-lg p-6 sm:p-8 mb-8 shadow-xs">
            <div className="flex flex-wrap items-center gap-2 mb-4">
              {publication.type && (
                <Badge variant="indigo" className="text-xs">
                  {publication.type}
                </Badge>
              )}
              {publicationDomain && (
                <Badge variant="default" className="text-xs">
                  {publicationDomain}
                </Badge>
              )}
              {position && (
                <Badge variant="primary" className="text-xs">
                  {position}
                </Badge>
              )}
              {publication.year && (
                <span className="text-xs font-mono text-muted-foreground">{publication.year}</span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-display text-foreground tracking-tight mb-6 leading-tight">
              {publication.title}
            </h1>

            {hasHeaderMeta && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                {publication.venue && (
                  <div className="p-3.5 rounded-md bg-secondary/40 border border-border">
                    <p className="text-xs font-mono uppercase text-muted-foreground mb-1">Venue</p>
                    <p className="text-sm font-semibold text-foreground flex items-center gap-2">
                      <BookOpen size={15} className="text-primary shrink-0" />
                      <span>{publication.venue}</span>
                    </p>
                  </div>
                )}
                {publication.publisher && (
                  <div className="p-3.5 rounded-md bg-secondary/40 border border-border">
                    <p className="text-xs font-mono uppercase text-muted-foreground mb-1">Publisher</p>
                    <p className="text-sm font-semibold text-foreground">{publication.publisher}</p>
                  </div>
                )}
                {authors.length > 0 && (
                  <div className={`${publication.venue && publication.publisher ? "md:col-span-2" : ""} p-3.5 rounded-md bg-secondary/40 border border-border`}>
                    <p className="text-xs font-mono uppercase text-muted-foreground mb-1">Authors</p>
                    <p className="text-sm text-muted-foreground">
                      <AuthorNames authors={authors} />
                    </p>
                  </div>
                )}
              </div>
            )}

            <div className="flex flex-wrap items-stretch gap-2.5">
              {publication.paperUrl && (
                <a
                  href={publication.paperUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-primary/30 bg-primary/5 text-primary hover:bg-primary/10 text-sm font-semibold transition-all"
                >
                  <ExternalLink size={16} />
                  <span>Read Paper</span>
                </a>
              )}
              <CiteDialog paper={publication} large />
              {projectSlug && (
                <Link
                  to={`/projects/${projectSlug}`}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-border bg-secondary/50 text-foreground hover:bg-secondary hover:border-border-active text-sm font-semibold transition-all"
                >
                  <FolderGit2 size={16} />
                  <span>Related project</span>
                </Link>
              )}
              {publication.proofUrl && (
                <a
                  href={publication.proofUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-border bg-secondary/50 text-foreground hover:bg-secondary hover:border-border-active text-sm font-medium transition-all"
                >
                  <Award size={16} className="text-amber-400" />
                  <span>Acceptance letter</span>
                </a>
              )}
            </div>
          </div>

          {(eventPhotos.length > 0 || publication.certificateUrl) && (
            <Card className="bg-card border-border mb-8 shadow-xs">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-foreground font-display text-lg">
                  <Camera className="text-primary size-5" aria-hidden="true" />
                  <span>At the conference</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
                {eventPhotos.map((photo, idx) => (
                  <ImageButton
                    key={photo}
                    src={photo}
                    title="Conference photo"
                    alt={`Photo ${idx + 1} of ${eventPhotos.length} from the ${publication.venue}`}
                  />
                ))}
                {publication.certificateUrl && (
                  <ImageButton src={publication.certificateUrl} title="Certificate" alt="Presentation certificate for this paper" />
                )}
              </CardContent>
            </Card>
          )}

          {/* 2-Column or 1-Column Technical Layout */}
          <div className={`grid grid-cols-1 ${hasSidebar ? "lg:grid-cols-12" : ""} gap-8 items-start`}>
            <div className={`${hasSidebar ? "lg:col-span-8" : "lg:col-span-12"} space-y-6`}>
              {/* TL;DR */}
              {publication.tldr && (
                <Card className="bg-card border-border shadow-xs">
                  <CardHeader>
                    <CardTitle className="text-foreground font-display text-lg">Summary</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground leading-relaxed text-sm sm:text-base text-left">
                      {publication.tldr}
                    </p>
                  </CardContent>
                </Card>
              )}

              {/* Problem Statement */}
              {publication.problem && (
                <Card className="bg-card border-border shadow-xs">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-foreground font-display text-lg">
                      <AlertCircle className="text-amber-400 size-5" />
                      <span>Problem</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground leading-relaxed text-sm sm:text-base text-left">
                      {publication.problem}
                    </p>
                  </CardContent>
                </Card>
              )}

              {/* Datasets */}
              {datasets.length > 0 && (
                <Card className="bg-card border-border shadow-xs">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-foreground font-display text-lg">
                      <Database className="text-primary size-5" />
                      <span>Datasets</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {datasets.map((dataset: any, idx: number) => (
                      <div key={idx} className="bg-secondary/40 border border-border rounded-md p-3.5 space-y-1 text-xs font-mono">
                        <div className="flex flex-wrap items-center gap-4">
                          {dataset.name && (
                            <p className="text-foreground">
                              <span className="text-muted-foreground uppercase mr-1">Dataset:</span>
                              <span className="font-semibold text-primary">{dataset.name}</span>
                            </p>
                          )}
                          {dataset.size && (
                            <p className="text-foreground">
                              <span className="text-muted-foreground uppercase mr-1">Samples:</span>
                              <span>{dataset.size}</span>
                            </p>
                          )}
                        </div>
                        {dataset.source && (
                          <p className="text-muted-foreground pt-1">
                            <span className="uppercase mr-1">Source:</span>
                            <span>{dataset.source}</span>
                          </p>
                        )}
                        {dataset.description && (
                          <p className="text-muted-foreground pt-1">
                            <span className="uppercase mr-1">Description:</span>
                            <span>{dataset.description}</span>
                          </p>
                        )}
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}

              {/* Methodology */}
              {(publication.methodology || publication.architecture) && (
                <Card className="bg-card border-border shadow-xs">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-foreground font-display text-lg">
                      <Beaker className="text-indigo-400 size-5" />
                      <span>Method</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {publication.methodology && (
                      <p className="text-muted-foreground text-sm leading-relaxed text-left">
                        {publication.methodology}
                      </p>
                    )}
                    {publication.architecture && (
                      <div className="bg-background border border-border p-3.5 rounded-md">
                        <p className="font-mono text-xs text-primary mb-1 uppercase tracking-wider">Model</p>
                        <p className="font-mono text-xs text-foreground break-words">{publication.architecture}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              {/* Experiments */}
              {(experiments.length > 0 || publication.performanceAnalysis) && (
                <Card className="bg-card border-border shadow-xs">
                  <CardHeader>
                    <CardTitle className="text-foreground font-display text-lg">Experiments</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {experiments.length > 0 && (
                      <ul className="space-y-2 text-xs sm:text-sm text-muted-foreground">
                        {experiments.map((exp: string, idx: number) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="text-primary mt-0.5">•</span>
                            <span className="leading-relaxed">{exp}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                    {publication.performanceAnalysis && (
                      <div className={experiments.length > 0 ? "pt-3 border-t border-border/60" : ""}>
                        <p className="font-mono text-xs uppercase text-foreground mb-1">Analysis</p>
                        <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                          {publication.performanceAnalysis}
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              {charts.length > 0 && (
                <Card className="bg-card border-border shadow-xs">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-foreground font-display text-lg">
                      <TrendingUp className="text-emerald-400 size-5" />
                      <span>Results</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResultsCharts charts={charts} />
                  </CardContent>
                </Card>
              )}

              {/* Deployment */}
              {publication.deployment && (
                <Card className="bg-card border-border shadow-xs">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-foreground font-display text-lg">
                      <Rocket className="text-emerald-400 size-5" />
                      <span>Related application</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div
                      className="text-muted-foreground text-sm leading-relaxed"
                      dangerouslySetInnerHTML={{
                        __html: safeHtml(publication.deployment),
                      }}
                    />
                  </CardContent>
                </Card>
              )}

              {/* Challenges and Insights Grid */}
              {(hasChallenges || hasInsights) && (
                <div className={`grid gap-6 ${hasChallenges && hasInsights ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1"}`}>
                  {hasChallenges && (
                    <Card className="bg-card border-border shadow-xs">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-foreground font-display text-base">
                          <AlertCircle className="text-amber-400 size-4" />
                          <span>Challenges</span>
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-2 text-xs text-muted-foreground">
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

                  {hasInsights && (
                    <Card className="bg-card border-border shadow-xs">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-foreground font-display text-base">
                          <Lightbulb className="text-primary size-4" />
                          <span>Insights</span>
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-2 text-xs text-muted-foreground">
                          {insights.map((insight: string, idx: number) => (
                            <li key={idx} className="flex items-start gap-2">
                              <span className="text-primary mt-0.5">→</span>
                              <span className="leading-relaxed">{insight}</span>
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>
                  )}
                </div>
              )}
            </div>

            {/* Sidebar Column */}
            {hasSidebar && (
              <div className="lg:col-span-4 space-y-6">
                {/* Key Results */}
                {hasKeyResults && (
                  <Card className="bg-card border-border shadow-xs">
                    <CardHeader>
                      <CardTitle className="text-foreground font-display text-base">Results in the paper</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2.5">
                        {keyResults.map((result: string, idx: number) => (
                          <div key={idx} className="p-3 rounded-md bg-secondary/30 border border-border">
                            <p className="text-xs font-mono text-foreground font-medium">{result}</p>
                          </div>
                        ))}
                      </div>
                      <p className="mt-3 text-xs text-muted-foreground leading-relaxed">
                        Figures as printed in the paper
                        {datasets.length > 0 && `, on ${datasets.map(({ name }) => name).join(", ")}`}. See the paper for how the
                        test images were chosen.
                      </p>
                    </CardContent>
                  </Card>
                )}

                {/* Publication Meta Info */}
                {hasCitation && (
                  <Card className="bg-card border-border shadow-xs">
                    <CardHeader>
                      <CardTitle className="text-foreground font-display text-base">Citation</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3 text-xs font-mono">
                      {publication.doiUrl && (
                        <div>
                          <p className="text-muted-foreground uppercase mb-1">DOI</p>
                          <a
                            href={publication.doiUrl.startsWith("http") ? publication.doiUrl : `https://doi.org/${publication.doiUrl}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-accent-foreground break-all hover:underline"
                          >
                            {publication.doiUrl}
                          </a>
                        </div>
                      )}
                      {publication.type && (
                        <div className={publication.doiUrl ? "pt-2 border-t border-border/60" : ""}>
                          <p className="text-muted-foreground uppercase mb-1">Type</p>
                          <p className="text-foreground">{publication.type}</p>
                        </div>
                      )}
                      {publicationDomain && (
                        <div className={publication.doiUrl || publication.type ? "pt-2 border-t border-border/60" : ""}>
                          <p className="text-muted-foreground uppercase mb-1">Topic</p>
                          <p className="text-foreground">{publicationDomain}</p>
                        </div>
                      )}
                      {publication.year && (
                        <div className={publication.doiUrl || publication.type || publicationDomain ? "pt-2 border-t border-border/60" : ""}>
                          <p className="text-muted-foreground uppercase mb-1">Year</p>
                          <p className="text-foreground">{publication.year}</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}
              </div>
            )}
          </div>

          {/* Previous / Next Navigation */}
          <div className="mt-12 pt-8 border-t border-border/60 flex items-center justify-between">
            {previousPublication ? (
              <Link
                to={`/publications/${previousPublication.slug}`}
                className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors group"
              >
                <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
                <div className="text-left">
                  <p className="text-xs font-mono text-muted-foreground uppercase">Previous Paper</p>
                  <p className="text-sm font-medium text-foreground line-clamp-1 max-w-xs">{previousPublication.title}</p>
                </div>
              </Link>
            ) : (
              <div />
            )}

            {nextPublication ? (
              <Link
                to={`/publications/${nextPublication.slug}`}
                className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors group text-right"
              >
                <div>
                  <p className="text-xs font-mono text-muted-foreground uppercase">Next Paper</p>
                  <p className="text-sm font-medium text-foreground line-clamp-1 max-w-xs">{nextPublication.title}</p>
                </div>
                <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
              </Link>
            ) : (
              <div />
            )}
          </div>
        </div>
      </div>
    </>
  );
}
