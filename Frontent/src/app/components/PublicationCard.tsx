import { Link } from "react-router";
import { ExternalLink, ArrowRight } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { normalizePublication, getPublicationBySlug } from "../../services/publicationsApi";
import { ownerPosition } from "../../services/authors";
import AuthorNames from "./AuthorNames";
import CiteDialog from "./CiteDialog";

export default function PublicationCard({ publication }: { publication: any }) {
  const queryClient = useQueryClient();
  const data = normalizePublication(publication);
  const position = ownerPosition(data.authors);
  // The server's list has no datasets, but the saved copy of the paper has them.
  const savedPaper = queryClient.getQueryData<any>(["publication", data.slug]);
  const datasets: { name: string; size: string }[] = data.datasets.length > 0 ? data.datasets : savedPaper?.datasets ?? [];

  const prefetchPublication = () => {
    if (data.slug) {
      queryClient.prefetchQuery({
        queryKey: ["publication", data.slug],
        queryFn: () => getPublicationBySlug(data.slug),
        staleTime: 5 * 60 * 1000,
      });
    }
  };

  return (
    <article
      onMouseEnter={prefetchPublication}
      className="py-7 sm:py-8 transition-colors duration-150 group"
    >
      {/* Metadata Strip: Publication Type, Domain, Publisher, Year */}
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mb-2.5 select-none">
        {data.type && (
          <span className="text-xs font-mono font-semibold text-primary uppercase tracking-wider">
            {data.type.trim()}
          </span>
        )}
        {data.domain && (
          <>
            <span className="text-xs text-border-active" aria-hidden="true">·</span>
            <span className="text-xs font-mono text-muted-foreground">
              {data.domain}
            </span>
          </>
        )}
        {data.publisher && (
          <>
            <span className="text-xs text-border-active" aria-hidden="true">·</span>
            <span className="text-xs font-mono text-muted-foreground">
              {data.publisher}
            </span>
          </>
        )}
        {position && (
          <>
            <span className="text-xs text-border-active" aria-hidden="true">·</span>
            <span className="text-xs font-mono font-semibold text-accent-foreground">{position}</span>
          </>
        )}
        {data.year && (
          <>
            <span className="text-xs text-border-active" aria-hidden="true">·</span>
            <span className="text-xs font-mono text-foreground font-semibold">
              {data.year}
            </span>
          </>
        )}
      </div>

      {/* Primary Title */}
      <Link
        to={`/publications/${data.slug}`}
        className="block group/title mb-2.5"
      >
        <h3 className="text-lg sm:text-xl font-bold font-display text-foreground group-hover/title:text-primary transition-colors leading-snug">
          {data.title}
        </h3>
      </Link>

      {/* Authors & Venue: 1 line with ellipsis on mobile, natural inline flow on desktop */}
      <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-x-2 gap-y-1 text-xs sm:text-sm text-muted-foreground mb-3">
        {data.authors && data.authors.length > 0 && (
          <span className="truncate block sm:inline max-w-full sm:max-w-none">
            <AuthorNames authors={data.authors} />
          </span>
        )}
        {data.venue && (
          <div className="flex items-center gap-2 min-w-0">
            {data.authors && data.authors.length > 0 && (
              <span className="text-border-active hidden sm:inline" aria-hidden="true">—</span>
            )}
            <span className="italic text-muted-foreground truncate">
              {data.venue}
            </span>
          </div>
        )}
      </div>

      {/* Contribution Summary */}
      {data.contributionSummary && data.contributionSummary !== "Summary unavailable" && (
        <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed mb-4 max-w-4xl text-left line-clamp-3">
          {data.contributionSummary}
        </p>
      )}

      {/* Datasets. Accuracy figures are only on the paper's own page, beside their context */}
      {datasets.length > 0 && (
        <ul aria-label="Datasets" className="hidden sm:flex flex-wrap items-center gap-1.5 mb-4">
          {datasets.map((dataset) => (
            <li
              key={dataset.name}
              className="px-2 py-0.5 rounded-sm border border-border bg-secondary text-xs text-muted-foreground"
            >
              {[dataset.name, dataset.size].filter(Boolean).join(" · ")}
            </li>
          ))}
        </ul>
      )}

      {/* Action & Identifier Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-border/50">
        {/* DOI Identifier */}
        {data.doiUrl ? (
          <a
            href={data.doiUrl.startsWith("http") ? data.doiUrl : `https://doi.org/${data.doiUrl}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-mono text-muted-foreground hover:text-primary transition-colors rounded-sm min-h-7"
          >
            <span className="text-xs uppercase font-semibold tracking-wider text-primary/80">DOI</span>
            <span className="truncate max-w-[200px] sm:max-w-xs">{data.doiUrl.replace("https://doi.org/", "")}</span>
            <ExternalLink size={11} className="shrink-0 text-muted-foreground/60" />
          </a>
        ) : (
          <div />
        )}

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5 ml-auto">
          <CiteDialog paper={data} />

          {data.paperUrl && (
            <a
              href={data.paperUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-primary-fill text-primary-foreground hover:bg-primary-hover text-xs font-semibold transition-colors select-none"
            >
              <ExternalLink size={12} />
              <span>Paper</span>
            </a>
          )}

          <Link
            to={`/publications/${data.slug}`}
            onMouseEnter={prefetchPublication}
            className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors group/link py-1 select-none rounded-sm"
          >
            <span>View Details</span>
            <ArrowRight size={13} className="group-hover/link:translate-x-0.5 transition-transform" />
          </Link>
        </div>
      </div>
    </article>
  );
}
