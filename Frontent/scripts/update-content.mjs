// Saves the current texts of the site into the website itself, so a visitor sees
// them at once while the free server is still waking up.
//
// Run it after changing texts in the database, then build and publish:
//   npm run update-content
import { readFile, writeFile } from "node:fs/promises";
import { listPages } from "./page-html.mjs";

const server = process.argv[2] ?? "https://mahfuj-portfolio.onrender.com";

async function get(path) {
  const answer = await fetch(`${server}/api/v1/${path}`);
  if (!answer.ok) throw new Error(`${path}: the server answered ${answer.status}`);
  return answer.json();
}

const [profile, stats, projectList, paperList, skills, experience, blogs] = await Promise.all(
  ["profile", "stats", "projects?limit=100", "publications?limit=100", "skills", "experience", "blogs?limit=50"].map(get),
);
const projects = await Promise.all(projectList.map((item) => get(`projects/${item.slug}`)));
const publications = await Promise.all(paperList.map((item) => get(`publications/${item.slug}`)));

// The article page styles the text itself.
const articles = await Promise.all(blogs.map(async ({ slug }) => {
  const article = await get(`blogs/${slug}`);
  return [slug, { ...article, content: article.content.replace(/<(style|script)[\s\S]*?<\/\1>/g, "").replaceAll("\r\n", "\n").trim() }];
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
const root = new URL("../", import.meta.url);
const readJson = async (file) => JSON.parse(await readFile(new URL(file, root), "utf8"));

// Pages with a changed text get today's date in the sitemap.
const itemOf = (page) => JSON.stringify(page.project ?? page.paper ?? page.blog);
const before = new Map(listPages(await readJson("src/data/content.json")).map((page) => [page.path, itemOf(page)]));
const oldArticles = await readJson("src/data/articles.json");
const meta = await readJson("src/data/page-meta.json");
const pages = listPages(content);
const isSame = (page) => before.get(page.path) === itemOf(page)
  && (!page.blog || oldArticles[page.blog.slug]?.content === Object.fromEntries(articles)[page.blog.slug].content);
for (const page of pages) {
  if (meta[page.path] && !isSame(page)) meta[page.path].updated = new Date().toISOString().slice(0, 10);
}

await writeFile(new URL("src/data/content.json", root), JSON.stringify(content, null, 2) + "\n");
await writeFile(new URL("src/data/articles.json", root), JSON.stringify(Object.fromEntries(articles), null, 2) + "\n");
await writeFile(new URL("src/data/page-meta.json", root), JSON.stringify(meta, null, 2) + "\n");
console.log(`Saved ${projects.length} projects, ${publications.length} papers and ${pages.length} addresses.`);
for (const { path } of pages) if (!meta[path]) console.log(`Add a short title and text for ${path} to src/data/page-meta.json.`);
