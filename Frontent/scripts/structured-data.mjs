// Describes each page for search engines (schema.org). Only facts that the page shows.
import { ownerIndex } from "../src/services/authors.ts";
import { SITE } from "../src/services/pageMeta.ts";

const doiAddress = (doi) => (doi.startsWith("http") ? doi : `https://doi.org/${doi}`);

function paperData(paper, url, person) {
  const owner = ownerIndex(paper.authors);
  return {
    "@type": "ScholarlyArticle",
    "@id": `${url}#paper`,
    url,
    headline: paper.title,
    name: paper.title,
    author: paper.authors.map((name, place) => (place === owner ? { "@type": "Person", "@id": person["@id"], name } : { "@type": "Person", name })),
    datePublished: String(paper.year),
    publisher: { "@type": "Organization", name: paper.publisher },
    isPartOf: { "@type": "PublicationVolume", name: paper.venue },
    about: paper.domain,
    identifier: { "@type": "PropertyValue", propertyID: "DOI", value: paper.doiUrl },
    sameAs: doiAddress(paper.doiUrl),
  };
}

function projectData(project, url, person) {
  return {
    "@type": "SoftwareSourceCode",
    "@id": `${url}#project`,
    url,
    name: project.title,
    description: project.summary,
    image: new URL(project.imageUrl, SITE).href,
    codeRepository: project.githubUrl,
    programmingLanguage: "Python",
    author: { "@id": person["@id"] },
    targetProduct: { "@type": "WebApplication", name: project.title, url: project.liveDemoUrl },
  };
}

function articleData(blog, url, person) {
  return {
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    url,
    mainEntityOfPage: url,
    headline: blog.title,
    description: blog.summary,
    datePublished: blog.publishedDate.slice(0, 10),
    author: { "@id": person["@id"] },
  };
}

const breadcrumbs = (...steps) => ({
  "@type": "BreadcrumbList",
  itemListElement: steps.map(([name, url], index) => ({ "@type": "ListItem", position: index + 1, name, item: url })),
});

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
