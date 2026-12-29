import DOMPurify from "dompurify";

const ATTRIBUTE = /\s+(?:(?:class|target|rel|data-[a-z-]+)="[^"<>]*"|data-[a-z-]+|href="(?:https?:\/\/|mailto:|\/|#)[^"<>]*")/.source;
const SAFE_TAG = new RegExp(`^</?(?:a|blockquote|br|code|div|em|h2|h3|li|ol|p|section|span|strong|ul)(?:${ATTRIBUTE})*\\s*/?>$`);

/**
 * Text with tags from the database, made safe to show. The site brings the styles.
 *
 * DOMPurify needs a browser. While the pages are built there is none, so there the
 * text must consist of known tags only, or the build stops.
 */
export function safeHtml(html: string) {
  if (DOMPurify.isSupported) return DOMPurify.sanitize(html, { FORBID_TAGS: ["style"], FORBID_ATTR: ["style"] });
  for (const [tag] of html.matchAll(/<[^>]*>?/g)) {
    if (!SAFE_TAG.test(tag)) throw new Error(`Not allowed in a saved text: ${tag}`);
  }
  return html;
}
