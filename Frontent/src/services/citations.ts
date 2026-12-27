export interface CitedPaper {
  title: string;
  authors: string[];
  year: number | string;
  venue: string;
  publisher: string;
  doiUrl: string | null;
}

/** Page numbers and proceedings titles, from the publishers' DOI records. */
export interface CitationDetails {
  pages?: string;
  proceedings?: string;
}

/** Splits "D. M. Asadujjaman" or "DM Asadujjaman" into the family name and the rest. */
function splitName(name: string) {
  const words = name.trim().split(/\s+/);
  const familyStart = words.length > 2 && words.at(-2) === "Al" ? -2 : -1;
  return { family: words.slice(familyStart).join(" "), given: words.slice(0, familyStart) };
}

function apaName(name: string) {
  const { family, given } = splitName(name);
  const initials = given
    .flatMap((word) => word.split("."))
    .filter(Boolean)
    .flatMap((word) => (/^[A-Z]{2,3}$/.test(word) ? [...word] : [word[0]]));
  return [family, initials.map((letter) => `${letter}.`).join(" ")].filter(Boolean).join(", ");
}

const PROPER_NAMES = new Set(["Bangla", "Rajshahi", "Informer"]);

/** APA titles have capitals only at the start, after a colon, in names and in short forms. */
function sentenceCase(title: string) {
  return title
    .split(" ")
    .map((word, index, words) => {
      const isStart = index === 0 || words[index - 1].endsWith(":");
      if (isStart || PROPER_NAMES.has(word) || /[A-Z]{2}/.test(word)) return word;
      return word.toLowerCase();
    })
    .join(" ");
}

const doiOf = (paper: CitedPaper) => paper.doiUrl?.replace(/^https?:\/\/(dx\.)?doi\.org\//, "") ?? "";

export function apaCitation(paper: CitedPaper, { pages, proceedings }: CitationDetails = {}) {
  const names = paper.authors.map(apaName);
  const authors = names.length > 1 ? `${names.slice(0, -1).join(", ")}, & ${names.at(-1)}` : names.join("");
  const source = `In ${proceedings ?? paper.venue}${pages ? ` (pp. ${pages.replace("-", "–")})` : ""}.`;
  return [
    `${authors} (${paper.year || "n.d."}).`,
    `${sentenceCase(paper.title)}.`,
    source,
    paper.publisher && `${paper.publisher}.`,
    doiOf(paper) && `https://doi.org/${doiOf(paper)}`,
  ].filter(Boolean).join(" ");
}

export function bibtexCitation(paper: CitedPaper, { pages, proceedings }: CitationDetails = {}) {
  const names = paper.authors.map(splitName);
  const firstWord = paper.title.split(/\s+/).find((word) => word.length > 3) ?? "paper";
  const key = `${names[0]?.family ?? ""}${paper.year}${firstWord}`.toLowerCase().replace(/[^a-z0-9]/g, "");
  const fields: Record<string, string | number | undefined> = {
    title: `{${paper.title}}`,
    author: names.map(({ family, given }) => `${family}, ${given.join(" ")}`).join(" and "),
    booktitle: proceedings ?? paper.venue,
    pages: pages?.replace("-", "--"),
    year: paper.year,
    publisher: paper.publisher,
    doi: doiOf(paper),
  };
  const lines = Object.entries(fields)
    .filter(([, value]) => value)
    .map(([name, value]) => `  ${name} = {${String(value).replace(/&/g, "\\&")}}`);
  return `@inproceedings{${key},\n${lines.join(",\n")}\n}`;
}
