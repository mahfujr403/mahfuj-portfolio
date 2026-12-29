// Saves the current texts of the database into the website itself, so a visitor sees them at
// once while the free server is still waking up, and search engines get a page for each item.
//
// GitHub runs this every day (.github/workflows/publish_content.yml). By hand:
//   npm run update-content
import { access, readFile, writeFile } from "node:fs/promises";
import { peerReviewed } from "../src/services/facts.ts";
import { listPages } from "./pages.mjs";

const server = process.argv[2] ?? "https://mahfuj-portfolio.onrender.com";
const root = new URL("../", import.meta.url);

/** The free server can need a minute to wake up. */
async function get(path) {
  for (let attempt = 1; ; attempt += 1) {
    try {
      const answer = await fetch(`${server}/api/v1/${path}`, { signal: AbortSignal.timeout(60_000) });
      if (!answer.ok) throw new Error(`the server answered ${answer.status}`);
      return await answer.json();
    } catch (error) {
      if (attempt === 4) throw new Error(`${path}: ${error.message}`);
      await new Promise((resolve) => setTimeout(resolve, 10_000));
    }
  }
}

const [profile, stats, projectList, paperList, skills, experience, blogs] = await Promise.all(
  ["profile", "stats", "projects?limit=100", "publications?limit=1000", "skills", "experience", "blogs?limit=50"].map(get),
);
// An empty answer is a fault of the server, not a wish to delete everything.
if (projectList.length === 0 || paperList.length === 0) throw new Error("The server sent no projects or no papers. Nothing was saved.");

const projects = await Promise.all(projectList.map((item) => get(`projects/${encodeURIComponent(item.slug)}`)));
const publications = await Promise.all(paperList.map((item) => get(`publications/${encodeURIComponent(item.slug)}`)));

// The article page styles the text itself.
const articles = await Promise.all(blogs.map(async ({ slug }) => {
  const article = await get(`blogs/${encodeURIComponent(slug)}`);
  return [slug, { ...article, content: (article.content ?? "").replace(/<(style|script)[\s\S]*?<\/\1>/g, "").replaceAll("\r\n", "\n").trim() }];
}));

const content = {
  profile,
  stats,
  projects,
  publications,
  skills: skills.data,
  experience: experience.data,
  blogs: blogs.map(({ content: _text, ...summary }) => summary),
};

const read = (file) => readFile(new URL(file, root), "utf8");
const readJson = async (file) => JSON.parse(await read(file));
const pages = listPages(content);

for (const { path } of pages) {
  if (!/^\/([a-z]+(\/[\w-]+)?)?$/.test(path)) throw new Error(`${path}: a slug may have only English letters, digits, "-" and "_".`);
}

// Pages with a changed text get today's date in the sitemap. Deleted pages lose their entry.
// The order of the fields and empty fields do not matter: a new column is not a new text.
const sorted = (_key, value) => (value && typeof value === "object" && !Array.isArray(value)
  ? Object.fromEntries(Object.entries(value).filter(([, item]) => item != null).sort(([a], [b]) => (a < b ? -1 : 1)))
  : value);
const itemOf = (page) => JSON.stringify(page.project ?? page.paper ?? page.blog, sorted);
const before = new Map(listPages(await readJson("src/data/content.json")).map((page) => [page.path, itemOf(page)]));
const oldArticles = await readJson("src/data/articles.json");
const newArticles = Object.fromEntries(articles);
const oldMeta = await readJson("src/data/page-meta.json");
const isSame = (page) => before.has(page.path) && before.get(page.path) === itemOf(page)
  && (!page.blog || oldArticles[page.blog.slug]?.content === newArticles[page.blog.slug].content);
const today = new Date().toISOString().slice(0, 10);
const listsChanged = before.size !== pages.length || pages.some(({ path }) => !before.has(path));
const papers = peerReviewed(publications).length;
const withPaperCount = (text) => text.replace(/\b\d+(?= peer-reviewed\b)/g, String(papers));

const meta = Object.fromEntries(pages.map((page) => {
  const entry = { ...oldMeta[page.path] };
  if (entry.description) entry.description = withPaperCount(entry.description);
  const isList = page.path === "/" || page.path === "/publications";
  if (!entry.updated || !isSame(page) || (isList && listsChanged)) entry.updated = today;
  return [page.path, entry];
}));

const save = (file, value) => writeFile(new URL(file, root), typeof value === "string" ? value : `${JSON.stringify(value, null, 2)}\n`);
await save("src/data/content.json", content);
await save("src/data/articles.json", newArticles);
await save("src/data/page-meta.json", meta);
await save("index.html", withPaperCount(await read("index.html")));

// Hints only. The page works without these.
const hint = (text) => console.log(`${process.env.GITHUB_ACTIONS ? "::warning::" : "Hint: "}${text}`);
for (const { slug, imageUrl, summary, role, paperSlug } of projects) {
  if (paperSlug && !publications.some((paper) => paper.slug === paperSlug)) hint(`Project ${slug}: there is no paper ${paperSlug}, so its page has no link.`);
  if (!summary) hint(`Project ${slug} has no summary.`);
  if (!role) hint(`Project ${slug} has no role, so its page has no "My role".`);
  if (!imageUrl) hint(`Project ${slug} has no picture.`);
  else if (imageUrl.startsWith("/")) await access(new URL(`public${imageUrl}`, root)).catch(() => hint(`Project ${slug}: the picture ${imageUrl} is not in the website.`));
}
for (const { slug, authors, year, doiUrl, tldr } of publications) {
  const missing = Object.entries({ authors: authors?.length, year, doi_url: doiUrl, tldr }).filter(([, value]) => !value).map(([name]) => name);
  if (missing.length > 0) hint(`Paper ${slug} has no ${missing.join(", ")}.`);
}
console.log(`Saved ${projects.length} projects, ${publications.length} papers and ${pages.length} addresses.`);
