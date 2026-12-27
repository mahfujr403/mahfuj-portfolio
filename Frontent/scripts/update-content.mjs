// Saves the current texts of the site into the website itself, so a visitor sees
// them at once while the free server is still waking up.
//
// Run it after changing texts in the database, then build and publish:
//   npm run update-content
import { writeFile } from "node:fs/promises";

const server = process.argv[2] ?? "https://mahfuj-portfolio.onrender.com";
const site = "https://md-mahfujur-rahman.vercel.app";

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
const pages = [
  "/",
  ...projects.map((item) => `/projects/${item.slug}`),
  "/publications",
  ...publications.map((item) => `/publications/${item.slug}`),
  ...blogs.map((item) => `/blog/${item.slug}`),
];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((page) => `  <url><loc>${site}${page}</loc></url>`).join("\n")}
</urlset>
`;

const root = new URL("../", import.meta.url);
await writeFile(new URL("src/data/content.json", root), JSON.stringify(content, null, 2) + "\n");
await writeFile(new URL("src/data/articles.json", root), JSON.stringify(Object.fromEntries(articles), null, 2) + "\n");
await writeFile(new URL("public/sitemap.xml", root), sitemap);
console.log(`Saved ${projects.length} projects, ${publications.length} papers and ${pages.length} addresses.`);
