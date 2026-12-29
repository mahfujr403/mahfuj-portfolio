import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getProjectBySlug, listProjects } from "../../services/projectsApi";
import { isNotFound } from "../../services/apiClient";

export function useProjects() {
  return useQuery({ queryKey: ["projects"], queryFn: () => listProjects(100, 0) });
}

export function useProjectDetail(slug?: string) {
  const queryClient = useQueryClient();

  const detailQuery = useQuery({
    queryKey: ["project", slug],
    queryFn: () => getProjectBySlug(slug as string),
    enabled: !!slug,
    // A list entry lacks most details, so it is shown only until the full project arrives.
    placeholderData: () => {
      const queries = queryClient.getQueriesData<any[]>({ queryKey: ["projects"] });
      for (const [, list] of queries) {
        if (Array.isArray(list)) {
          const found = list.find((p) => p.slug === slug);
          if (found) return found;
        }
      }
      return undefined;
    },
    staleTime: 5 * 60 * 1000,
  });

  // A saved copy must not outlive a project that was deleted.
  return {
    project: isNotFound(detailQuery.error) ? null : detailQuery.data ?? null,
    loading: detailQuery.isLoading && !detailQuery.data,
    isMissing: isNotFound(detailQuery.error),
    error: detailQuery.error instanceof Error ? detailQuery.error.message : null,
  };
}
