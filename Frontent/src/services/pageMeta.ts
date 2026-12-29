import saved from "../data/page-meta.json" with { type: "json" };

export const SITE = "https://md-mahfujur-rahman.vercel.app";
export const OWNER = "Md. Mahfujur Rahman";

/**
 * The title, text and last change of a page for search results. Those in page-meta.json win.
 * A new paper or project without an entry there gets its own title and summary.
 */
export function pageMeta(path: string, title: string, description?: string | null) {
  const entry = (saved as Record<string, { title: string; description: string; updated?: string }>)[path];
  return entry ?? { title: `${title} | ${OWNER}`, description: description ?? "", updated: undefined };
}
