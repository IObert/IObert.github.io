import { useEffect } from "react";
import { canonicalUrl, serializeJsonLd, type PageMeta } from "@/lib/seo";

function setMeta(attr: "name" | "property", key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

/**
 * Keeps the document head in sync with the current page during client-side
 * navigation. The initial values come from the prerendered HTML.
 */
export function usePageMeta(meta: PageMeta) {
  useEffect(() => {
    document.title = meta.title;
    setMeta("name", "description", meta.description);
    setMeta("property", "og:title", meta.title);
    setMeta("property", "og:description", meta.description);
    setMeta("property", "og:url", canonicalUrl(meta));
    setMeta("name", "twitter:title", meta.title);
    setMeta("name", "twitter:description", meta.description);
    const canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonical) canonical.href = canonicalUrl(meta);

    let ldJson = document.getElementById("ld-json");
    if (meta.jsonLd) {
      if (!ldJson) {
        ldJson = document.createElement("script");
        ldJson.id = "ld-json";
        ldJson.setAttribute("type", "application/ld+json");
        document.head.appendChild(ldJson);
      }
      ldJson.textContent = serializeJsonLd(meta.jsonLd);
    } else {
      ldJson?.remove();
    }
  }, [meta]);
}
