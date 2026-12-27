import type { QueryClient } from "@tanstack/react-query";
import saved from "../data/content.json";
import { normalizeProfile } from "./profileApi";
import { normalizePublications } from "./publicationsApi";

/**
 * Fills the cache with the texts saved at build time (npm run update-content).
 *
 * updatedAt: 0 marks them as old, so every page still asks the server and shows
 * the newer answer. If the server sleeps or fails, the saved texts stay.
 */
export function fillFromSavedContent(queryClient: QueryClient) {
  const publications = normalizePublications(saved.publications);
  const seed = (key: unknown[], data: unknown) => queryClient.setQueryData(key, data, { updatedAt: 0 });

  seed(["profile"], normalizeProfile(saved.profile));
  seed(["portfolio-stats"], saved.stats);
  seed(["skills"], saved.skills);
  seed(["experience"], saved.experience);
  seed(["blogs"], saved.blogs);
  seed(["projects", 6, 0], saved.projects.slice(0, 6));
  seed(["publications", 3, 0], publications.slice(0, 3));
  seed(["publications", 200, 0], publications);
  saved.projects.forEach((project) => seed(["project", project.slug], project));
  publications.forEach((publication) => seed(["publication", publication.slug], publication));
}
