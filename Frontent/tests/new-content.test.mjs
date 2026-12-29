// A project or paper that is only in the database must look like the others. Run: npm test
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { pageHtml } from "../scripts/page-html.mjs";
import { listPages } from "../scripts/pages.mjs";
import { cardTexts, liveProjects, papersKind, papersSentence, peerReviewed, withCounts } from "../src/services/facts.ts";
import { pageMeta } from "../src/services/pageMeta.ts";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
const bare = { slug: "abc", title: "Abc" };
const isFirst = (authors) => authors[0] === "Me";
const paper = (type, publisher, ...authors) => ({ type, publisher, authors });

test("the sentence about the papers counts them", () => {
  const papers = [paper("Conference", "IEEE", "Me"), paper("Conference", "IEEE", "You", "Me"), paper("Conference", "Springer Nature", "Me")];
  assert.equal(papersSentence(papers, isFirst), "3 peer-reviewed conference papers: 2 IEEE and 1 Springer. First author on two.");
  papers.push(paper("Journal", "Elsevier", "You"));
  assert.equal(papersSentence(papers, isFirst), "4 peer-reviewed papers: 2 IEEE, 1 Springer and 1 Elsevier. First author on two.");
  assert.equal(papersKind(papers), "Peer-reviewed papers");
  assert.equal(papersSentence([], isFirst), "");
});

test("a preprint or a paper without a type is not called peer-reviewed", () => {
  const papers = [paper("Conference", "IEEE", "You"), paper("Preprint", "arXiv", "Me"), paper(null, null)];
  assert.equal(peerReviewed(papers).length, 1);
  assert.equal(papersSentence(papers, isFirst), "1 peer-reviewed conference paper: 1 IEEE.");
  assert.equal(papersKind(papers), "Papers");
});

test("counts in the first sentence follow the lists", () => {
  const text = "10 peer-reviewed papers, 2 live AI apps and 1,200+ automated tests.";
  assert.equal(withCounts(text, { papers: 11, projects: 3 }), "11 peer-reviewed papers, 3 live AI apps and 1,200+ automated tests.");
  assert.equal(withCounts(text, { papers: 0, projects: 0 }), text);
  assert.equal(liveProjects([{ liveDemoUrl: "https://a.b" }, { liveDemoUrl: null }]).length, 1);
});

test("a project card shows only what belongs to that project", () => {
  assert.deepEqual(cardTexts({ ...bare, tag: "featured" }), { badge: "", highlights: [], steps: [] });
  assert.deepEqual(cardTexts({ ...bare, model: { framework: "PyTorch", architecture: "U-Net" }, dataset: { name: "Data", size: "10 images" } }), {
    badge: "PyTorch",
    highlights: [{ label: "Model", value: "U-Net", detail: undefined }, { label: "Dataset", value: "Data", detail: "10 images" }]
      .map(({ detail, ...item }) => (detail ? { ...item, detail } : item)),
    steps: [],
  });
});

test("an item with only a slug and a title still gets a whole page", () => {
  const content = { projects: [bare], publications: [{ slug: "xyz", title: "Xyz" }], blogs: [] };
  for (const page of listPages(content)) {
    const result = pageHtml(html, page, content, "text");
    assert.doesNotMatch(result, /undefined|null/, page.path);
  }
});

test("long titles and summaries are cut for search results after a whole word", () => {
  const { title, description } = pageMeta("/projects/abc", "word ".repeat(30), "sentence ".repeat(40));
  assert.ok(title.length <= 60 && title.endsWith("word…"));
  assert.ok(description.length <= 155 && description.endsWith("sentence…"));
});
