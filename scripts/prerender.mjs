// Turns the client build in dist/ into one static HTML file per route, so
// every page is served with HTTP 200, real content and its own metadata.
// Runs after `vite build` (client) and `vite build --ssr` (server entry).
import { readFile, writeFile, rm } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const distDir = path.join(root, "dist");
const serverDir = path.join(root, "dist-ssr");

const { render, renderHeadTags, localToday, buildLatestFeed, SITE_URL, PRERENDERED_PAGES, NOT_FOUND_PAGE } = await import(
  pathToFileURL(path.join(serverDir, "entry-server.js")).href
);

const template = await readFile(path.join(distDir, "index.html"), "utf8");
const META_BLOCK = /<!-- page-meta:start[^>]*-->[\s\S]*?<!-- page-meta:end -->/;
const ROOT_DIV = '<div id="root"></div>';

if (!META_BLOCK.test(template) || !template.includes(ROOT_DIV)) {
  throw new Error("dist/index.html is missing the page-meta block or the empty root div");
}

// Date-dependent content (upcoming vs. past talks) is rendered for this date.
// The browser hydrates with the same date, then switches to the visitor's.
const today = localToday();

function buildPage(url, meta, options) {
  return template
    .replace(META_BLOCK, () => renderHeadTags(meta, options))
    .replace(
      ROOT_DIV,
      () => `<div id="root" data-render-date="${today}">${render(url, today)}</div>`
    );
}

// GitHub Pages serves /speaking from speaking.html.
function outputFile(routePath) {
  return routePath === "/" ? "index.html" : `${routePath.slice(1)}.html`;
}

for (const page of PRERENDERED_PAGES) {
  const file = outputFile(page.path);
  await writeFile(path.join(distDir, file), buildPage(page.path, page));
  console.log(`prerendered ${page.path} -> dist/${file}`);
}

// GitHub Pages serves 404.html, with status 404, for any unknown path.
await writeFile(
  path.join(distDir, "404.html"),
  buildPage(NOT_FOUND_PAGE.path, NOT_FOUND_PAGE, { indexable: false })
);
console.log("prerendered not-found page -> dist/404.html");

// sitemap.xml: lastmod is the date of the last commit that touched a page's
// sources, so rebuilding without changes does not move it. Pages without an
// entry here fall back to any change under src/.
const SITEMAP = {
  "/": { sources: ["src/pages/Home.tsx", "src/data/profile.ts", "src/data/highlights.ts"], changefreq: "monthly", priority: "1.0" },
  "/speaking": { sources: ["src/pages/Speaking.tsx", "src/data/talks.ts", "src/data/profile.ts"], changefreq: "monthly", priority: "0.8" },
  "/writing": { sources: ["src/pages/Writing.tsx", "src/data/articles.ts"], changefreq: "weekly", priority: "0.8" },
  "/coding": { sources: ["src/pages/Coding.tsx", "src/data/coding.ts"], changefreq: "monthly", priority: "0.8" },
};

function lastCommitDate(paths) {
  try {
    const date = execFileSync("git", ["log", "-1", "--format=%cs", "--", ...paths], {
      cwd: root,
      encoding: "utf8",
    }).trim();
    return date || today;
  } catch {
    return today; // not a git checkout
  }
}

const urls = PRERENDERED_PAGES.map((page) => {
  const entry = SITEMAP[page.path] ?? { sources: ["src"], changefreq: "monthly", priority: "0.5" };
  const loc = page.path === "/" ? `${SITE_URL}/` : `${SITE_URL}${page.path}`;
  return `  <url>
    <loc>${loc}</loc>
    <lastmod>${lastCommitDate(entry.sources)}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`;
});
await writeFile(
  path.join(distDir, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>
`
);
console.log("generated dist/sitemap.xml");

// latest.json: newest articles and upcoming talks, read daily by the GitHub
// profile README (IObert/IObert) to update its sections.
await writeFile(
  path.join(distDir, "latest.json"),
  JSON.stringify(buildLatestFeed(today), null, 2) + "\n"
);
console.log("generated dist/latest.json");

await rm(serverDir, { recursive: true, force: true });
