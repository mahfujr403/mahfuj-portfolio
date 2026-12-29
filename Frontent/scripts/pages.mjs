/** Every page of the site. heading and summary are what the page itself shows. pageMeta makes the texts for search results. */
import { OWNER } from "../src/services/pageMeta.ts";

export function listPages({ projects, publications, blogs }) {
  return [
    { path: "/", heading: OWNER },
    ...projects.map((item) => ({ path: `/projects/${item.slug}`, heading: item.title, summary: item.summary, image: item.imageUrl, project: item })),
    { path: "/publications", heading: "Publications" },
    ...publications.map((item) => ({ path: `/publications/${item.slug}`, heading: item.title, summary: item.tldr || item.contributionSummary, paper: item })),
    ...blogs.map((item) => ({ path: `/blog/${item.slug}`, heading: item.title, summary: item.summary, image: item.imageUrl, blog: item })),
  ];
}
