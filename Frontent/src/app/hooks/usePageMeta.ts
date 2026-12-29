import { useEffect } from "react";
import { useLocation } from "react-router";
import { OWNER, pageMeta, SITE } from "../../services/pageMeta";

function setTag(selector: string, attribute: string, value: string, create: () => HTMLElement) {
  const tag = document.head.querySelector<HTMLElement>(selector) ?? document.head.appendChild(create());
  tag.setAttribute(attribute, value);
}

const element = (name: string, attributes: Record<string, string>) => () => {
  const tag = document.createElement(name);
  Object.entries(attributes).forEach(([key, value]) => tag.setAttribute(key, value));
  return tag;
};

/**
 * Sets the title, the search description and the canonical address of the open page.
 * The site name is added to the title, unless page-meta.json has another title.
 */
export function usePageMeta(heading: string, summary?: string | null, { hidden = false } = {}) {
  const { pathname } = useLocation();
  const path = pathname.replace(/(.)\/+$/, "$1");
  const { title, description } = hidden ? { title: `${heading} | ${OWNER}`, description: "" } : pageMeta(path, heading, summary);

  useEffect(() => {
    document.title = title;
    if (description) {
      setTag('meta[name="description"]', "content", description, element("meta", { name: "description" }));
    }
    setTag('link[rel="canonical"]', "href", SITE + path, element("link", { rel: "canonical" }));
    setTag('meta[name="robots"]', "content", hidden ? "noindex" : "index, follow", element("meta", { name: "robots" }));
  }, [title, description, path, hidden]);
}
