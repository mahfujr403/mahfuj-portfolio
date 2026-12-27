// Checks the texts and files that are saved into the website. Run: npm test
import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { test } from "node:test";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url));
const content = JSON.parse(await read("src/data/content.json"));
const roles = JSON.parse(await read("src/data/project-roles.json"));
const experience = JSON.parse(await read("src/data/experience.json").catch(() => "[]"));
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

test("experience starts with the research job, and the dates fit together", () => {
  assert.equal(experience[0]?.organization, "King's Lab, Varendra University");
  assert.deepEqual(experience[0].roles.map(({ title, start, end }) => [title, start, end]), [
    ["ML Research Engineer", "2024-12", "2026-05"],
  ]);
  // One employer, newest role first. The first role ends the day before the second starts.
  assert.equal(experience.length, 2);
  assert.equal(experience[1].organization, "Achieve Exam Center");
  assert.deepEqual(experience[1].roles.map(({ title, start, end }) => [title, start, end]), [
    ["Branch In-Charge", "2026-12-16", undefined],
    ["Executive", "2024-09", "2026-12-15"],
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
