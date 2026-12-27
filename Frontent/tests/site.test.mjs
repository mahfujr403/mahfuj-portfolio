// Checks the texts and files that are saved into the website. Run: npm test
import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { test } from "node:test";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url));
const content = JSON.parse(await read("src/data/content.json"));
const roles = JSON.parse(await read("src/data/project-roles.json"));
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
  const sitemap = String(await read("public/sitemap.xml"));
  for (const { slug } of content.projects) assert.ok(sitemap.includes(`/projects/${slug}<`), slug);
  for (const { slug } of content.publications) assert.ok(sitemap.includes(`/publications/${slug}<`), slug);
  assert.match(String(await read("public/robots.txt")), /Sitemap: https:\/\/.+\/sitemap\.xml/);
});

test("person data is valid and the preview picture has the stated size", async () => {
  const person = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/)[1]);
  assert.equal(person.name, content.profile.name);
  assert.equal(person.jobTitle, content.profile.tagline);
  const picture = await read("public/images/social-preview.png");
  assert.deepEqual([picture.readUInt32BE(16), picture.readUInt32BE(20)], [1200, 630]);
});

test("the OncoVision entry matches the app", async () => {
  const project = content.projects.find(({ slug }) => slug === "oncovision-ai");
  // The models get raw 0-255 values, and nothing loads a model during a request.
  assert.doesNotMatch(JSON.stringify(project), /normali[sz]ation|lazy|only when needed|Python 3\.10/i);
  // An own picture must exist, or visitors see an empty frame.
  assert.match(project.imageUrl, /^\/images\//);
  assert.ok((await read(`public${project.imageUrl}`)).length > 0);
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
