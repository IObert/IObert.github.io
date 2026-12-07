// Turns the client build in dist/ into one static HTML file per route, so
// every page is served with HTTP 200, real content and its own metadata.
// Runs after `vite build` (client) and `vite build --ssr` (server entry).
import { readFile, writeFile, rm } from "node:fs/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const distDir = path.join(root, "dist");
const serverDir = path.join(root, "dist-ssr");

const { render, renderHeadTags, PRERENDERED_PAGES, NOT_FOUND_PAGE } = await import(
  pathToFileURL(path.join(serverDir, "entry-server.js")).href
);

const template = await readFile(path.join(distDir, "index.html"), "utf8");
const META_BLOCK = /<!-- page-meta:start[^>]*-->[\s\S]*?<!-- page-meta:end -->/;
const ROOT_DIV = '<div id="root"></div>';

if (!META_BLOCK.test(template) || !template.includes(ROOT_DIV)) {
  throw new Error("dist/index.html is missing the page-meta block or the empty root div");
}

function buildPage(url, meta, options) {
  return template
    .replace(META_BLOCK, () => renderHeadTags(meta, options))
    .replace(ROOT_DIV, () => `<div id="root">${render(url)}</div>`);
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

await rm(serverDir, { recursive: true, force: true });
