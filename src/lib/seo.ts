import { profile, socialLinks } from "@/data/profile";

export const SITE_URL = "https://iobert.me";
export const SOCIAL_IMAGE = `${SITE_URL}/card.png`;

export interface PageMeta {
  /** Route path, e.g. "/speaking". */
  path: string;
  title: string;
  description: string;
  /** Structured data (schema.org) for this page, written as JSON-LD. */
  jsonLd?: Record<string, unknown>;
}

/** schema.org Person, using only facts that are visible on the home page. */
export const PERSON_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  jobTitle: profile.jobTitle,
  worksFor: { "@type": "Organization", name: profile.employer },
  address: {
    "@type": "PostalAddress",
    addressLocality: profile.city,
    addressCountry: profile.countryCode,
  },
  url: `${SITE_URL}/`,
  image: `${SITE_URL}${profile.portrait}`,
  sameAs: socialLinks.map((link) => link.url),
};

/**
 * Metadata for every route. The prerender script writes these into each
 * page's static HTML (for crawlers and link previews), and usePageMeta keeps
 * the document head in sync during client-side navigation.
 */
export const PAGES = {
  home: {
    path: "/",
    title: "Marius Obert - Developer, Speaker, Writer",
    description:
      "Marius Obert is a Developer Evangelist at Twilio in Munich. He builds AI agents for voice and messaging and teaches developers how to do it.",
    jsonLd: PERSON_JSON_LD,
  },
  speaking: {
    path: "/speaking",
    title: "Speaking - Marius Obert",
    description:
      "Past speaking engagements and conference talks by Marius Obert. Available for keynotes, workshops, and technical sessions.",
  },
  writing: {
    path: "/writing",
    title: "Writing - Marius Obert",
    description:
      "Articles and blog posts by Marius Obert about web development, TypeScript, React, and software engineering.",
  },
  coding: {
    path: "/coding",
    title: "Coding Projects - Marius Obert",
    description:
      "Open source projects and side projects by Marius Obert. Developer tools, React components, and more.",
  },
} satisfies Record<string, PageMeta>;

export const NOT_FOUND_PAGE: PageMeta = {
  path: "/404",
  title: "404 - Page Not Found | Marius Obert",
  description: "The page you're looking for doesn't exist.",
};

/** Routes that get their own prerendered HTML file. */
export const PRERENDERED_PAGES: PageMeta[] = Object.values(PAGES);

/** JSON for a <script type="application/ld+json">, safe to inline in HTML. */
export function serializeJsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function canonicalUrl(meta: PageMeta): string {
  return meta.path === "/" ? `${SITE_URL}/` : `${SITE_URL}${meta.path}`;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/** The page-specific <head> tags, as an HTML string for the prerenderer. */
export function renderHeadTags(meta: PageMeta, { indexable = true } = {}): string {
  const title = escapeHtml(meta.title);
  const description = escapeHtml(meta.description);
  const url = escapeHtml(canonicalUrl(meta));
  const tags = [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}" />`,
    indexable
      ? `<link rel="canonical" href="${url}" />`
      : `<meta name="robots" content="noindex" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta name="twitter:title" content="${title}" />`,
    `<meta name="twitter:description" content="${description}" />`,
  ];
  if (meta.jsonLd) {
    tags.push(`<script type="application/ld+json" id="ld-json">${serializeJsonLd(meta.jsonLd)}</script>`);
  }
  return tags.join("\n    ");
}
