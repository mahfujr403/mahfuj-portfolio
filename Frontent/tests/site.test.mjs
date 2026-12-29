// Checks the texts and files that are saved into the website. Run: npm test
import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { test } from "node:test";
import { listPages, notFoundHtml, pageHtml, renderPages, sitemapXml } from "../scripts/page-html.mjs";
import { ownerPosition } from "../src/services/authors.ts";
import { apaCitation, bibtexCitation } from "../src/services/citations.ts";
import { sizedImage } from "../src/services/images.ts";
import { safeHtml } from "../src/services/safeHtml.ts";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url));
const content = JSON.parse(await read("src/data/content.json"));
const roles = JSON.parse(await read("src/data/project-roles.json"));
const homePapers = JSON.parse(await read("src/data/home-papers.json"));
const projectPapers = JSON.parse(await read("src/data/project-papers.json"));
const html = String(await read("index.html"));

test("saved content has every section of the home page", () => {
  assert.ok(content.profile.name && content.profile.tagline && content.profile.resumeUrl);
  assert.equal(content.projects.length, content.stats.projects);
  assert.equal(content.publications.length, content.stats.publications);
  assert.ok(content.skills.length > 0);
});

test("every project says what the role was", () => {
  for (const { slug } of content.projects) assert.ok(roles[slug], slug);
});

test("every paper has a title, authors, a year and a DOI", () => {
  for (const paper of content.publications) {
    assert.ok(paper.title && paper.year && paper.authors.length > 0, paper.slug);
    assert.match(paper.doiUrl, /10\.\d{4,}\//, paper.slug);
  }
});

test("claims without a source stay out", () => {
  const banned = /production[- ](grade|ready)|enterprise|clinical (pathology|decision|triage)|99\.9[69]%|100(\.0+)?% accuracy|zero hallucination/i;
  for (const text of [JSON.stringify(content), JSON.stringify(roles), html]) {
    assert.equal(text.match(banned)?.[0], undefined);
  }
});

test("the sitemap lists every project and paper", async () => {
  const sitemap = sitemapXml(listPages(content));
  assert.equal(sitemap.match(/<lastmod>20\d\d-\d\d-\d\d<\/lastmod>/g).length, listPages(content).length);
  for (const { slug } of content.projects) assert.ok(sitemap.includes(`/projects/${slug}<`), slug);
  for (const { slug } of content.publications) assert.ok(sitemap.includes(`/publications/${slug}<`), slug);
  assert.match(String(await read("public/robots.txt")), /Sitemap: https:\/\/.+\/sitemap\.xml/);
});

test("person data is valid and the preview picture has the stated size", async () => {
  const person = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/)[1]);
  assert.equal(person.name, content.profile.name);
  assert.equal(person.jobTitle, content.profile.tagline);
  assert.equal(person.image, content.profile.profileImage);
  const picture = await read("public/images/social-preview.png");
  assert.deepEqual([picture.readUInt32BE(16), picture.readUInt32BE(20)], [1200, 630]);
});

// A lecturer at the same university has the same name. These links tell the two apart.
test("the person data and the site name the same profiles", async () => {
  const person = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/)[1]);
  const orcid = "https://orcid.org/0009-0001-3674-7152";
  assert.equal(person["@id"], `${person.url}#person`);
  assert.equal(person.identifier.value, orcid);
  const plain = (url) => url.replace("://www.", "://").replace(/&hl=en$/, "").replace(/\/$/, "");
  const shown = content.profile.socialLinks.map(({ url }) => plain(url));
  assert.ok(shown.includes(orcid));
  assert.deepEqual(person.sameAs.map(plain).sort(), shown.sort());
  const icons = String(await read("src/app/components/socialIcons.tsx"));
  for (const { icon } of content.profile.socialLinks) assert.match(icons, new RegExp(`\\b${icon}:`), icon);
});

test("the OncoVision entry matches the app", async () => {
  const project = content.projects.find(({ slug }) => slug === "oncovision-ai");
  // The models get raw 0-255 values, and nothing loads a model during a request.
  assert.doesNotMatch(JSON.stringify(project), /normali[sz]ation|lazy|only when needed|Python 3\.10/i);
  // The card names every network of the ensemble, as the project page does.
  const card = String(await read("src/app/components/ProjectCard.tsx"));
  const detail = card.match(/value: "Multi-Model Ensemble Inference",\s+detail: "([^"]+)"/)[1];
  for (const name of project.model.architecture.match(/\w*Net\w*\d/g)) assert.ok(detail.includes(name), name);
});

test("every project picture is saved with the site", async () => {
  // A missing picture shows an empty frame.
  for (const { slug, imageUrl } of content.projects) {
    assert.match(imageUrl, /^\/images\//, slug);
    assert.ok((await read(`public${imageUrl}`)).length > 0, slug);
  }
});

test("the home page shows both first-author papers", () => {
  const papers = homePapers.map((slug) => content.publications.find((paper) => paper.slug === slug));
  assert.equal(papers.filter(Boolean).length, 3);
  const isFirst = ({ authors }) => /^Md\.? Mahfujur Rahman$/.test(authors[0]);
  for (const paper of content.publications.filter(isFirst)) assert.ok(homePapers.includes(paper.slug), paper.slug);
});

test("every project links to a paper that exists", () => {
  for (const { slug } of content.projects) {
    assert.ok(content.publications.some((paper) => paper.slug === projectPapers[slug]), slug);
  }
});

const light = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (a, b) => (Math.max(light(a), light(b)) + 0.05) / (Math.min(light(a), light(b)) + 0.05);

test("buttons, texts and form fields have enough contrast", async () => {
  const theme = String(await read("src/styles/theme.css"));
  const colour = (name) => theme.match(new RegExp(`--${name}: (#\\w{6})`))[1];
  assert.ok(contrast("#ffffff", colour("primary-fill")) >= 4.5);
  assert.ok(contrast("#ffffff", colour("primary-hover")) >= 4.5);
  for (const surface of ["background", "card"]) {
    assert.ok(contrast(colour("muted-foreground"), colour(surface)) >= 4.5, surface);
    assert.ok(contrast(colour("input"), colour(surface)) >= 3, surface);
  }
});

test("the site says Resume, not CV", async () => {
  const folder = new URL("../src/", import.meta.url);
  for (const file of await readdir(folder, { recursive: true })) {
    if (/\.(tsx?|json)$/.test(file)) assert.doesNotMatch(String(await read(`src/${file}`)), /\bCV\b/, file);
  }
  assert.doesNotMatch(html, /\bCV\b/);
});

test("the Resume button opens the PDF that is saved with the site", async () => {
  // An outside link kept an old resume online after its claims were corrected.
  assert.match(content.profile.resumeUrl, /^\/[\w-]+\.pdf$/);
  const pdf = await read(`public${content.profile.resumeUrl}`);
  assert.equal(String(pdf.subarray(0, 5)), "%PDF-");
});

test("experience starts with the research job, and the dates fit together", () => {
  const experience = content.experience ?? [];
  assert.equal(experience[0]?.organization, "King's Lab, Varendra University");
  assert.deepEqual(experience[0].roles.map(({ title, start, end }) => [title, start, end]), [
    ["ML Research Engineer", "2024-12", "2026-05"],
  ]);
  // One employer, newest role first. The first role ends in the month the second starts.
  assert.equal(experience.length, 2);
  assert.equal(experience[1].organization, "Achieve Exam Center");
  assert.deepEqual(experience[1].roles.map(({ title, start, end }) => [title, start, end]), [
    ["Branch In-Charge", "2026-12", null],
    ["Executive", "2024-09", "2026-12"],
  ]);
});

test("the home page, the menu and the section numbers have the same order", async () => {
  const component = async (name) => String(await read(`src/app/components/${name}.tsx`));
  const home = String(await read("src/app/pages/HomePage.tsx"));
  const sections = [...home.matchAll(/^ {6}<(\w+) \/>$/gm)].map(([, name]) => name).filter((name) => name !== "Hero");
  const ids = [];
  for (const [index, name] of sections.entries()) {
    const source = await component(name);
    assert.equal(source.match(/tracking-widest text-primary font-semibold">(\d\d)</)?.[1], `0${index + 1}`, name);
    ids.push(source.match(/<section\s+id="(\w+)"/)[1]);
  }
  assert.ok(ids.includes("experience"));
  const navbar = await component("Navbar");
  assert.deepEqual([...navbar.matchAll(/href: "\/#(\w+)"/g)].map(([, id]) => id), ids);
  // The menu's scroll check goes from the bottom of the page to the top.
  assert.deepEqual([...navbar.matchAll(/\{ id: "(\w+)"/g)].map(([, id]) => id).reverse(), ["hero", ...ids]);
});

test("APA and BibTeX citations follow their formats", async () => {
  const details = JSON.parse(await read("src/data/citation-details.json"));
  const paper = content.publications.find(({ slug }) => slug === "mango-weather-impact-rajshahi");
  assert.equal(
    apaCitation(paper, details[paper.slug]),
    "Al Bassam, A., Tamim, A., Rahman, M. M., Ikbal, M. M., & Asadujjaman, D. M. (2026). " +
      "Trend and anomaly detection of weather variables and their agro-implications for mango cultivation in Rajshahi. " +
      "In 2026 IEEE 2nd International Conference on Quantum Photonics, Artificial Intelligence & Networking (QPAIN) (pp. 1–6). " +
      "IEEE. https://doi.org/10.1109/QPAIN69676.2026.11545534",
  );
  const bibtex = bibtexCitation(paper, details[paper.slug]);
  assert.match(bibtex, /^@inproceedings\{albassam2026trend,/);
  assert.match(bibtex, /author = \{Al Bassam, Abdullah and Tamim, Abdullah and Rahman, Md Mahfujur and /);
  assert.match(bibtex, /Artificial Intelligence \\& Networking/);
  for (const { slug } of content.publications) assert.ok(details[slug]?.pages, slug);
});

test("the owner's place in the author list is right", () => {
  const places = Object.fromEntries(content.publications.map(({ slug, authors }) => [slug, ownerPosition(authors)]));
  assert.ok(Object.values(places).every(Boolean));
  assert.equal(places["ocr-icdsa"], "1st author");
  assert.equal(places["ocr-qpain"], "3rd author");
  assert.equal(ownerPosition(["Someone Else"]), "");
});

test("paper cards show no accuracy without its context", async () => {
  assert.doesNotMatch(String(await read("src/app/components/PublicationCard.tsx")), /keyResults|accuracy:/);
  for (const { slug, tldr, contributionSummary } of content.publications) {
    assert.doesNotMatch(`${tldr} ${contributionSummary}`, /\d%/, slug);
  }
});

test("the image split is given only where it is confirmed", () => {
  const withSplit = content.publications.filter(({ methodology }) => /70% training/.test(methodology ?? "")).map(({ slug }) => slug);
  assert.deepEqual(withSplit.sort(), ["braintumor-qpain", "colon-lung-cancer-iccit", "face-recognition", "ocr-qpain"]);
});

test("a certificate is shown with one paper only", () => {
  const certificates = content.publications.map((paper) => paper.certificateUrl).filter(Boolean);
  assert.equal(new Set(certificates).size, certificates.length);
});

test("every page has its own title, text and address for link previews", () => {
  const pages = listPages(content);
  assert.equal(pages.length, content.projects.length + content.publications.length + content.blogs.length + 2);
  const titles = pages.map((page) => pageHtml(html, page, content).match(/<title>([^<]+)<\/title>/)[1]);
  assert.equal(new Set(titles).size, pages.length);
  for (const page of pages) {
    const result = pageHtml(html, page, content);
    assert.ok(result.includes(`<link rel="canonical" href="https://md-mahfujur-rahman.vercel.app${page.path}" />`), page.path);
    assert.ok(result.includes(`<meta property="og:url" content="https://md-mahfujur-rahman.vercel.app${page.path}" />`), page.path);
  }
  assert.match(notFoundHtml(html), /name="robots" content="noindex"/);
  assert.doesNotMatch(notFoundHtml(html), /rel="canonical"/);
});

test("titles and texts for search results have a good length", async () => {
  const saved = JSON.parse(await read("src/data/page-meta.json"));
  assert.deepEqual(Object.keys(saved).sort(), listPages(content).map(({ path }) => path).sort());
  for (const [path, { title, description }] of Object.entries(saved)) {
    assert.ok(title.length <= 60, `${path}: title has ${title.length} characters`);
    assert.ok(description.length >= 110 && description.length <= 155, `${path}: text has ${description.length} characters`);
  }
  assert.ok(html.includes(`<title>${saved["/"].title}</title>`));
  assert.ok(html.includes(`<meta name="description" content="${saved["/"].description}" />`));
});

test("every page can be read without JavaScript", async () => {
  const pages = listPages(content);
  const bodies = await renderPages(pages.map(({ path }) => path));
  for (const page of pages) {
    const body = bodies[page.path];
    assert.equal(body.match(/<h1/g)?.length, 1, page.path);
    assert.ok(body.includes('href="/publications"'), page.path);
    assert.doesNotMatch(body, /<script|Loading…|animate-pulse/, page.path);
  }
  for (const { slug } of content.publications) assert.ok(bodies["/publications"].includes(`href="/publications/${slug}"`), slug);
  assert.ok(bodies["/"].includes(content.projects[0].title));
});

test("structured data names the page and links to the owner", () => {
  for (const page of listPages(content)) {
    const { "@graph": graph } = JSON.parse(pageHtml(html, page, content).match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/)[1]);
    const [person, main] = graph;
    assert.equal(person["@type"], "Person");
    assert.ok(main.url.endsWith(page.path), page.path);
    if (!page.paper) continue;
    assert.equal(main.author.length, page.paper.authors.length);
    // Two papers have a second author with the same name, who is someone else.
    assert.equal(main.author.filter((author) => author["@id"] === person["@id"]).length, 1, page.path);
    assert.match(main.sameAs, /^https:\/\/doi\.org\/10\./);
  }
});

test("only known tags get into the built pages", () => {
  assert.equal(safeHtml('<p class="a">Text <a href="/projects/x">link</a></p>'), '<p class="a">Text <a href="/projects/x">link</a></p>');
  for (const bad of ["<script>x</script>", "<img src=x>", '<p onclick="x">', '<a href="javascript:x">', "<p"]) assert.throws(() => safeHtml(bad), bad);
});

test("unknown addresses are not answered with the home page", async () => {
  const { rewrites } = JSON.parse(await read("vercel.json"));
  assert.deepEqual(rewrites.map(({ source }) => source), ["/api/:path*"]);
});

test("the saved article is there and brings no styles of its own", async () => {
  const articles = JSON.parse(await read("src/data/articles.json"));
  for (const { slug } of content.blogs) {
    assert.ok(articles[slug]?.content.length > 500, slug);
    assert.doesNotMatch(articles[slug].content, /<(style|script)/, slug);
  }
});

test("only Cloudinary pictures are asked for in a smaller size", () => {
  const picture = "https://res.cloudinary.com/x/image/upload/v1/a.png";
  assert.equal(sizedImage(picture, 640), "https://res.cloudinary.com/x/image/upload/f_auto,q_auto,c_limit,w_640/v1/a.png");
  assert.equal(sizedImage("/images/a.jpg", 640), "/images/a.jpg");
});

// Without them the lines break anew when the web font arrives, and the page jumps.
test("fonts of the device stand in at the width of the web font", async () => {
  const css = String(await read("src/styles/fonts.css"));
  const [, order] = css.match(/--font-sans: ([^;]+);/);
  for (const name of order.match(/'Stand-in [^']+'/g)) {
    const faces = css.split("@font-face").filter((face) => face.includes(`font-family: ${name}`));
    assert.equal(faces.length, 3, name);
    for (const face of faces) assert.match(face, /size-adjust: 10\d(\.\d)?%/);
  }
  assert.equal(order.match(/'Stand-in /g).length, 2);
});
