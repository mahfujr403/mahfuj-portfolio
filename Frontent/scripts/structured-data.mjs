// Describes each page for search engines (schema.org). Only facts that the page shows.
import { ownerIndex } from "../src/services/authors.ts";
import { SITE } from "../src/services/pageMeta.ts";

const doiAddress = (doi) => (doi.startsWith("http") ? doi : `https://doi.org/${doi}`);

function paperData(paper, url, person) {
  const authors = paper.authors ?? [];
  const owner = ownerIndex(authors);
  return known({
    "@type": "ScholarlyArticle",
    "@id": `${url}#paper`,
    url,
    headline: paper.title,
    name: paper.title,
    author: authors.map((name, place) => (place === owner ? { "@type": "Person", "@id": person["@id"], name } : { "@type": "Person", name })),
    datePublished: paper.year && String(paper.year),
    publisher: paper.publisher && { "@type": "Organization", name: paper.publisher },
    isPartOf: paper.venue && { "@type": /^journal/i.test(paper.type ?? "") ? "Periodical" : "PublicationVolume", name: paper.venue },
    about: paper.domain,
    identifier: paper.doiUrl && { "@type": "PropertyValue", propertyID: "DOI", value: paper.doiUrl },
    sameAs: paper.doiUrl && doiAddress(paper.doiUrl),
  });
}

function projectData(project, url, person) {
  return known({
    "@type": "SoftwareSourceCode",
    "@id": `${url}#project`,
    url,
    name: project.title,
    description: project.summary,
    image: project.imageUrl && new URL(project.imageUrl, SITE).href,
    codeRepository: project.githubUrl,
    programmingLanguage: /\b(python|flask|fastapi|django|tensorflow|pytorch)\b/i.test((project.techStack ?? []).join(" ")) ? "Python" : undefined,
    author: { "@id": person["@id"] },
    targetProduct: project.liveDemoUrl && { "@type": "WebApplication", name: project.title, url: project.liveDemoUrl },
  });
}

function articleData(blog, url, person) {
  return known({
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    url,
    mainEntityOfPage: url,
    headline: blog.title,
    description: blog.summary,
    datePublished: blog.publishedDate?.slice(0, 10),
    author: { "@id": person["@id"] },
  });
}

const breadcrumbs = (...steps) => ({
  "@type": "BreadcrumbList",
  itemListElement: steps.map(([name, url], index) => ({ "@type": "ListItem", position: index + 1, name, item: url })),
});

/** Leaves out what a new item does not have yet. */
const known = (data) => Object.fromEntries(Object.entries(data).filter(([, value]) => value != null && value !== ""));

/** person is the entry in index.html. It is part of every page. */
export function structuredData({ path, project, paper, blog }, { publications }, person) {
  const url = SITE + path;
  const home = ["Home", `${SITE}/`];
  const papers = ["Publications", `${SITE}/publications`];
  const { "@context": context, ...owner } = person;
  const graph = [owner];

  if (project) graph.push(projectData(project, url, owner), breadcrumbs(home, [project.title, url]));
  else if (paper) graph.push(paperData(paper, url, owner), breadcrumbs(home, papers, [paper.title, url]));
  else if (blog) graph.push(articleData(blog, url, owner), breadcrumbs(home, [blog.title, url]));
  else if (path === "/publications") {
    graph.push({
      "@type": "CollectionPage",
      "@id": url,
      url,
      name: "Publications",
      author: { "@id": owner["@id"] },
      mainEntity: {
        "@type": "ItemList",
        itemListElement: publications.map(({ slug, title }, index) => ({ "@type": "ListItem", position: index + 1, name: title, url: `${url}/${slug}` })),
      },
    }, breadcrumbs(home, papers));
  } else if (path === "/") {
    graph.push(
      { "@type": "WebSite", "@id": `${url}#website`, url, name: owner.name, publisher: { "@id": owner["@id"] } },
      { "@type": "ProfilePage", "@id": `${url}#page`, url, name: owner.name, mainEntity: { "@id": owner["@id"] } },
    );
  } else throw new Error(`No structured data for ${path}`);

  return { "@context": context, "@graph": graph };
}
