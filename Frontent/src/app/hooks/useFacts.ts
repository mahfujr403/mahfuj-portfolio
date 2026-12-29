import { useQuery } from "@tanstack/react-query";
import { liveProjects, peerReviewed } from "../../services/facts";
import { useProjects } from "./useProjects";
import { listPublications } from "../../services/publicationsApi";

/** The number of papers and projects, counted in the same lists that the pages show. */
export function useFacts() {
  const { data: projects = [] } = useProjects();
  const { data: papers = [] } = useQuery({ queryKey: ["publications", 200, 0], queryFn: () => listPublications(200, 0) });
  return { papers: peerReviewed(papers).length, projects: liveProjects(projects).length };
}
