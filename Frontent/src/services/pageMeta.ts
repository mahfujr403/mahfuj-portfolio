import saved from "../data/page-meta.json" with { type: "json" };

export const SITE = "https://md-mahfujur-rahman.vercel.app";
export const OWNER = "Md. Mahfujur Rahman";

const TITLE_LENGTH = 60;
const TEXT_LENGTH = 155;

/** Cuts a text after a whole word. */
function shorten(text: string, length: number) {
  const plain = text.replace(/\s+/g, " ").trim();
  if (plain.length <= length) return plain;
  return `${plain.slice(0, length - 1).replace(/\s+\S*$/, "").replace(/[\s,;:.–-]+$/, "")}…`;
}

function searchTitle(heading: string) {
  const withOwner = `${heading} | ${OWNER}`;
  return withOwner.length <= TITLE_LENGTH ? withOwner : shorten(heading, TITLE_LENGTH);
}

/**
 * The title, text and last change of a page for search results. Those in page-meta.json win.
 * A new paper or project gets them from its own title and summary.
 */
export function pageMeta(path: string, heading: string, summary?: string | null) {
  const entry = (saved as Record<string, { title?: string; description?: string; updated?: string }>)[path];
  return {
    title: entry?.title ?? searchTitle(heading),
    description: entry?.description ?? shorten(summary || heading, TEXT_LENGTH),
    updated: entry?.updated,
  };
}
