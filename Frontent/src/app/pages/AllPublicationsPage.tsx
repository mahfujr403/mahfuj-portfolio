import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";
import PublicationCard from "../components/PublicationCard";
import { Input } from "../components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Search, Filter, ArrowLeft } from "lucide-react";
import { usePublications } from "../hooks/usePublications";
import { usePageMeta } from "../hooks/usePageMeta";

const SORTS = ["year-desc", "year-asc", "title"];

export default function AllPublicationsPage() {
  const [address, setAddress] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(address.get("q") ?? "");
  const [chosenDomain, setFilterDomain] = useState(address.get("topic") ?? "all");
  const [sortBy, setSortBy] = useState(SORTS.find((sort) => sort === address.get("sort")) ?? SORTS[0]);
  const { data: publications, loading } = usePublications(200, 0);

  usePageMeta(
    "Publications | Md. Mahfujur Rahman",
    "10 peer-reviewed conference papers on computer vision, medical imaging, Bangla digits and forecasting, with authors and DOI links.",
  );

  const domains = useMemo(() => {
    const uniqueDomains = Array.from(new Set(publications.map((p) => p.domain).filter(Boolean)));
    return ["all", ...uniqueDomains];
  }, [publications]);

  const filterDomain = domains.includes(chosenDomain) ? chosenDomain : "all";

  // Keeps the search in the address, so the list can be shared and "Back" shows it again.
  useEffect(() => {
    const wait = window.setTimeout(() => {
      const next = new URLSearchParams();
      if (searchQuery.trim()) next.set("q", searchQuery.trim());
      if (chosenDomain !== "all") next.set("topic", chosenDomain);
      if (sortBy !== SORTS[0]) next.set("sort", sortBy);
      if (next.toString() !== address.toString()) setAddress(next, { replace: true, preventScrollReset: true });
    }, 300);
    return () => window.clearTimeout(wait);
  }, [searchQuery, chosenDomain, sortBy, address, setAddress]);

  const filteredAndSortedPublications = useMemo(() => {
    let filtered = publications;

    if (searchQuery) {
      const query = searchQuery.trim().toLowerCase();
      filtered = filtered.filter(
        (pub) =>
          [pub.title, pub.venue, pub.publisher, pub.domain, pub.contributionSummary, ...pub.authors].some((text) => text?.toLowerCase().includes(query))
      );
    }

    if (filterDomain !== "all") {
      filtered = filtered.filter((pub) => pub.domain === filterDomain);
    }

    filtered = [...filtered].sort((a, b) => {
      switch (sortBy) {
        case "year-desc":
          return (b.year ?? 0) - (a.year ?? 0);
        case "year-asc":
          return (a.year ?? 0) - (b.year ?? 0);
        case "title":
          return a.title.localeCompare(b.title);
        default:
          return 0;
      }
    });

    return filtered;
  }, [publications, searchQuery, filterDomain, sortBy]);

  return (
    <div className="min-h-screen pt-8 sm:pt-10 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link
          to="/#publications"
          className="inline-flex items-center gap-2 min-h-7 text-sm font-medium text-muted-foreground hover:text-primary transition-colors mb-7 group"
        >
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
          <span>Back to Home</span>
        </Link>

        {/* Page Header */}
        <div className="mb-10 text-left">
          <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-bold font-display text-foreground tracking-tight mb-3">
            Publications
          </h1>
          <p className="text-base sm:text-lg text-muted-foreground max-w-3xl leading-relaxed">
            Peer-reviewed conference papers, with authors in the published order.
          </p>
        </div>

        {/* Filter and Search Toolbar */}
        <div className="bg-card border border-border rounded-lg p-5 sm:p-6 mb-8 shadow-xs">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5">
            <div className="md:col-span-6 relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" size={17} />
              <Input
                type="search"
                aria-label="Search publications"
                placeholder="Search by title, topic, author or venue"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            <div className="md:col-span-3">
              <Select value={filterDomain} onValueChange={setFilterDomain}>
                <SelectTrigger aria-label="Topic">
                  <div className="flex items-center gap-2 truncate">
                    <Filter size={14} className="text-primary shrink-0" />
                    <SelectValue placeholder="Domain" />
                  </div>
                </SelectTrigger>
                <SelectContent>
                  {domains.map((domain) => (
                    <SelectItem key={domain} value={domain}>
                      {domain === "all" ? "All topics" : domain}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="md:col-span-3">
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger aria-label="Sort by">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="year-desc">Newest first</SelectItem>
                  <SelectItem value="year-asc">Oldest first</SelectItem>
                  <SelectItem value="title">Title, A to Z</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-border/60 flex items-center justify-between text-xs font-mono text-muted-foreground">
            <p role="status">
              {loading && publications.length === 0
                ? "Loading…"
                : `${filteredAndSortedPublications.length} of ${publications.length} papers`}
            </p>
            {(searchQuery || filterDomain !== "all") && (
              <button
                onClick={() => {
                  setSearchQuery("");
                  setFilterDomain("all");
                }}
                type="button"
                className="inline-flex items-center min-h-7 text-accent-foreground hover:underline cursor-pointer"
              >
                Reset filters
              </button>
            )}
          </div>
        </div>

        {/* Publications List */}
        {loading && publications.length === 0 ? (
          <div className="w-full divide-y divide-border/60">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="py-7 sm:py-8 space-y-3.5 animate-pulse">
                <div className="flex items-center gap-2">
                  <div className="h-4 w-20 bg-secondary/60 rounded-sm" />
                  <div className="h-4 w-24 bg-secondary/40 rounded-sm" />
                  <div className="h-4 w-16 bg-secondary/40 rounded-sm" />
                </div>
                <div className="h-6 w-3/4 bg-secondary/70 rounded-sm" />
                <div className="h-4 w-1/2 bg-secondary/40 rounded-sm" />
                <div className="h-4 w-full bg-secondary/30 rounded-sm" />
                <div className="flex justify-between items-center pt-3 border-t border-border/40">
                  <div className="h-4 w-44 bg-secondary/40 rounded-sm" />
                  <div className="flex gap-2">
                    <div className="h-7 w-16 bg-secondary/50 rounded-md" />
                    <div className="h-7 w-20 bg-secondary/50 rounded-md" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : filteredAndSortedPublications.length === 0 ? (
          <div className="text-center py-20 bg-card border border-border rounded-lg p-8">
            <p className="text-muted-foreground text-sm font-mono">No paper matches this search.</p>
          </div>
        ) : (
          <div className="w-full divide-y divide-border/60">
            <h2 className="sr-only">Papers</h2>
            {filteredAndSortedPublications.map((publication) => (
              <PublicationCard key={publication.id} publication={publication} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
