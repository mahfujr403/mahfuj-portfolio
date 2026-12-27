// Writes one HTML file for every page after the build. LinkedIn, search engines and
// other tools that read only the HTML then see the title, text and picture of that page.
// Other addresses get 404.html with a real "not found" status.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const SITE = "https://md-mahfujur-rahman.vercel.app";
const OWNER = "Md. Mahfujur Rahman";

const escape = (text) => text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** The same titles and texts as usePageMeta sets in the browser. */
export function listPages({ projects, publications, blogs }) {
  return [
    ...projects.map((item) => ({ path: `/projects/${item.slug}`, title: item.title, text: item.summary, image: item.imageUrl })),
    {
      path: "/publications",
      title: "Publications",
      text: "10 peer-reviewed conference papers on computer vision, medical imaging, Bangla digits and forecasting, with authors and DOI links.",
    },
    ...publications.map((item) => ({ path: `/publications/${item.slug}`, title: item.title, text: item.tldr })),
    ...blogs.map((item) => ({ path: `/blog/${item.slug}`, title: item.title, text: item.summary, image: item.imageUrl })),
  ];
}

function replaceOnce(html, pattern, value) {
  if (!pattern.test(html)) throw new Error(`index.html has no ${pattern}`);
  return html.replace(pattern, () => value);
}

export function pageHtml(html, { path, title, text, image }) {
  const meta = (html, name, value) =>
    replaceOnce(html, new RegExp(`<meta (name|property)="${name}" content="[^"]*" />`), `<meta ${name.startsWith("og:") ? "property" : "name"}="${name}" content="${escape(value)}" />`);

  let page = replaceOnce(html, /<title>[^<]*<\/title>/, `<title>${escape(`${title} | ${OWNER}`)}</title>`);
  page = replaceOnce(page, /<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${SITE}${path}" />`);
  page = meta(page, "description", text);
  page = meta(page, "og:url", SITE + path);
  page = meta(page, "og:title", title);
  page = meta(page, "og:description", text);
  if (image) {
    page = meta(page, "og:image", new URL(image, SITE).href);
    page = meta(page, "og:image:alt", title);
    page = page.replace(/\s*<meta property="og:image:(width|height)" content="\d+" \/>/g, "");
  }
  return page;
}

export function notFoundHtml(html) {
  const page = replaceOnce(html, /<title>[^<]*<\/title>/, `<title>Page not found | ${OWNER}</title>`);
  return replaceOnce(page, /\s*<link rel="canonical" href="[^"]*" \/>/, '\n  <meta name="robots" content="noindex" />');
}

export default function pageHtmlPlugin() {
  let folder;
  return {
    name: "page-html",
    apply: "build",
    configResolved: (config) => {
      folder = resolve(config.root, config.build.outDir);
    },
    closeBundle: async () => {
      const html = await readFile(resolve(folder, "index.html"), "utf8");
      const content = JSON.parse(await readFile(new URL("../src/data/content.json", import.meta.url), "utf8"));
      for (const page of listPages(content)) {
        await mkdir(resolve(folder, `.${page.path}`), { recursive: true });
        await writeFile(resolve(folder, `.${page.path}/index.html`), pageHtml(html, page));
      }
      await writeFile(resolve(folder, "404.html"), notFoundHtml(html));
    },
  };
}
