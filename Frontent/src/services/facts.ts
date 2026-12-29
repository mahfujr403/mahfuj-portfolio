// Counts and sentences that follow from the projects and papers, so nobody has to edit them.

const PEER_REVIEWED = /^(conference|journal)/i;
const WORDS = ["none", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];

const and = (parts: string[]) => (parts.length > 1 ? `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}` : parts.join(""));

/** Only these types count as peer-reviewed. A preprint is listed, but not counted. */
export const peerReviewed = <Paper extends { type?: string | null }>(papers: Paper[]) =>
  papers.filter(({ type }) => PEER_REVIEWED.test((type ?? "").trim()));

export const liveProjects = <Project extends { liveDemoUrl?: string | null }>(projects: Project[]) =>
  projects.filter(({ liveDemoUrl }) => Boolean(liveDemoUrl));

/** "10 peer-reviewed conference papers: 7 IEEE and 3 Springer. First author on two." */
export function papersSentence(papers: { type?: string | null; publisher?: string | null; authors?: string[] | null }[], isFirstAuthor: (authors: string[]) => boolean) {
  const reviewed = peerReviewed(papers);
  if (reviewed.length === 0) return "";
  const kinds = new Set(reviewed.map(({ type }) => type!.trim().toLowerCase()));
  const kind = kinds.size === 1 ? `${[...kinds][0]} ` : "";

  const publishers = new Map<string, number>();
  for (const { publisher } of reviewed) {
    const name = (publisher ?? "").replace(/ Nature$/, "").trim() || "other";
    publishers.set(name, (publishers.get(name) ?? 0) + 1);
  }
  const split = [...publishers].sort((a, b) => b[1] - a[1]).map(([name, count]) => `${count} ${name}`);

  const first = reviewed.filter(({ authors }) => isFirstAuthor(authors ?? [])).length;
  return [
    `${reviewed.length} peer-reviewed ${kind}paper${reviewed.length === 1 ? "" : "s"}: ${and(split)}.`,
    first > 0 && `First author on ${WORDS[first] ?? first}.`,
  ].filter(Boolean).join(" ");
}

/** The heading text of the page with all papers. */
export function papersKind(papers: { type?: string | null }[]) {
  if (papers.length === 0 || peerReviewed(papers).length < papers.length) return "Papers";
  return papers.every(({ type }) => /^conference/i.test(type!.trim())) ? "Peer-reviewed conference papers" : "Peer-reviewed papers";
}

/** Puts today's counts into a text such as "10 peer-reviewed papers, 2 live AI apps". */
export function withCounts(text: string, { papers, projects }: { papers: number; projects: number }) {
  return text
    .replace(/\b\d+(?= peer-reviewed\b)/g, (old) => (papers > 0 ? String(papers) : old))
    .replace(/\b\d+(?= live\b)/g, (old) => (projects > 0 ? String(projects) : old));
}

const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");

export interface ProjectCardTexts {
  badge: string;
  highlights: { label: string; value: string; detail?: string }[];
  steps: { title: string; detail?: string }[];
}

/** What the card of a project says besides title and summary. Never a text of another project. */
export function cardTexts(project: any): ProjectCardTexts {
  const card = project?.card ?? {};
  const list = (value: unknown): any[] => (Array.isArray(value) ? value : []);
  const own = list(card.highlights).filter((item) => text(item?.label) && text(item?.value));
  const facts = [
    { label: "Model", value: text(project?.model?.architecture) },
    { label: "Dataset", value: text(project?.dataset?.name), detail: text(project?.dataset?.size) || undefined },
  ].filter(({ value }) => value && value !== "N/A");
  return {
    badge: text(card.badge) || text(project?.model?.framework),
    highlights: own.length > 0 ? own : facts,
    steps: list(card.steps).filter((step) => text(step?.title)),
  };
}
