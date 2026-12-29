// Writes one HTML file for every page after the build, with the title, the picture, the
// structured data and the whole text of that page, and the sitemap. LinkedIn, search engines and AI tools
// can then read it without running JavaScript. Other addresses get 404.html with a real
// "not found" status.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { createServer } from "vite";
import { OWNER, pageMeta, SITE } from "../src/services/pageMeta.ts";
import { structuredData } from "./structured-data.mjs";

const PERSON = /<script type="application\/ld\+json">([\s\S]+?)<\/script>/;
const EMPTY_PAGE = '<div id="root"></div>';

const escape = (text) => text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** heading and summary are what the page itself shows. pageMeta makes the texts for search results. */
export function listPages({ projects, publications, blogs }) {
  return [
    { path: "/", heading: OWNER },
    ...projects.map((item) => ({ path: `/projects/${item.slug}`, heading: item.title, summary: item.summary, image: item.imageUrl, project: item })),
    { path: "/publications", heading: "Publications" },
    ...publications.map((item) => ({ path: `/publications/${item.slug}`, heading: item.title, summary: item.tldr, paper: item })),
    ...blogs.map((item) => ({ path: `/blog/${item.slug}`, heading: item.title, summary: item.summary, image: item.imageUrl, blog: item })),
  ];
}

function replaceOnce(html, pattern, value) {
  if (!html.match(pattern)) throw new Error(`index.html has no ${pattern}`);
  return html.replace(pattern, () => value);
}

/** The part of the site that shows each kind of page (src/app/routes.tsx). */
function pageModule({ path, project, paper, blog }) {
  if (path === "/") return "HomePage";
  if (project) return "ProjectDetailPage";
  if (paper) return "PublicationDetailPage";
  return blog ? "BlogDetailPage" : "AllPublicationsPage";
}

/** Script files that the page needs besides those in index.html, so they load at once. */
function pageScripts(bundle, name) {
  const files = new Set();
  const add = (file) => {
    if (files.has(file) || !bundle[file]) return;
    files.add(file);
    bundle[file].imports.forEach(add);
  };
  const chunks = Object.values(bundle).filter((file) => file.type === "chunk");
  add(chunks.find((chunk) => chunk.facadeModuleId?.endsWith(`/pages/${name}.tsx`)).fileName);
  return [...files];
}

function withScripts(html, files) {
  const links = files.filter((file) => !html.includes(`/${file}"`)).map((file) => `  <link rel="modulepreload" crossorigin href="/${file}">\n`);
  return html.replace("</head>", () => `${links.join("")}</head>`);
}

/** body is the text of the page as HTML, from src/entry-server.tsx. */
export function pageHtml(html, page, content, body = "") {
  const { path, heading, summary, image } = page;
  const { title, description } = pageMeta(path, heading, summary);
  const meta = (html, name, value) =>
    replaceOnce(html, new RegExp(`<meta (name|property)="${name}" content="[^"]*" />`), `<meta ${name.startsWith("og:") ? "property" : "name"}="${name}" content="${escape(value)}" />`);

  const person = JSON.parse(html.match(PERSON)[1]);
  const data = JSON.stringify(structuredData(page, content, person)).replaceAll("<", "\\u003c");
  let result = replaceOnce(html, PERSON, `<script type="application/ld+json">${data}</script>`);
  result = replaceOnce(result, EMPTY_PAGE, `<div id="root">${body}</div>`);
  // The home page keeps the link preview of index.html.
  if (path === "/") return result;

  result = replaceOnce(result, /<title>[^<]*<\/title>/, `<title>${escape(title)}</title>`);
  result = replaceOnce(result, /<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${SITE}${path}" />`);
  result = meta(result, "description", description);
  result = meta(result, "og:url", SITE + path);
  result = meta(result, "og:title", heading);
  result = meta(result, "og:description", description);
  if (page.paper || page.blog) result = meta(result, "og:type", "article");
  if (image) {
    result = meta(result, "og:image", new URL(image, SITE).href);
    result = meta(result, "og:image:alt", heading);
    result = result.replace(/\s*<meta property="og:image:(width|height)" content="\d+" \/>/g, "");
  }
  return result;
}

export function sitemapXml(pages) {
  const entries = pages.map(({ path, heading }) => {
    const { updated } = pageMeta(path, heading);
    return `  <url><loc>${SITE}${path}</loc>${updated ? `<lastmod>${updated}</lastmod>` : ""}</url>\n`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join("")}</urlset>\n`;
}

export function notFoundHtml(html) {
  const page = replaceOnce(html, /<title>[^<]*<\/title>/, `<title>Page not found | ${OWNER}</title>`);
  return replaceOnce(page, /\s*<link rel="canonical" href="[^"]*" \/>/, '\n  <meta name="robots" content="noindex" />');
}

/** Turns every page into HTML with the same components that the browser uses. */
export async function renderPages(paths) {
  const root = fileURLToPath(new URL("../", import.meta.url));
  const server = await createServer({
    root,
    configFile: false,
    mode: "production",
    logLevel: "error",
    appType: "custom",
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true, include: [] },
    plugins: [react()],
  });
  try {
    const { render } = await server.ssrLoadModule("/src/entry-server.tsx");
    const bodies = {};
    for (const path of paths) bodies[path] = await render(path);
    return bodies;
  } finally {
    await server.close();
  }
}

export default function pageHtmlPlugin() {
  let folder;
  let bundle;
  return {
    name: "page-html",
    apply: "build",
    configResolved: (config) => {
      folder = resolve(config.root, config.build.outDir);
    },
    writeBundle: (_options, files) => {
      bundle = files;
    },
    closeBundle: async () => {
      const html = await readFile(resolve(folder, "index.html"), "utf8");
      const content = JSON.parse(await readFile(new URL("../src/data/content.json", import.meta.url), "utf8"));
      const pages = listPages(content);
      const bodies = await renderPages(pages.map(({ path }) => path));
      for (const page of pages) {
        await mkdir(resolve(folder, `.${page.path}`), { recursive: true });
        await writeFile(resolve(folder, `.${page.path}/index.html`), withScripts(pageHtml(html, page, content, bodies[page.path]), pageScripts(bundle, pageModule(page))));
      }
      await writeFile(resolve(folder, "404.html"), notFoundHtml(html));
      await writeFile(resolve(folder, "sitemap.xml"), sitemapXml(pages));
    },
  };
}
