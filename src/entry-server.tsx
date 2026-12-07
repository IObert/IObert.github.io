/* eslint-disable react-refresh/only-export-components -- build-time entry, never hot-reloaded */
import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import App from "./App";

export { PRERENDERED_PAGES, NOT_FOUND_PAGE, renderHeadTags } from "./lib/seo";

/** Render the app for one URL to static HTML (used by scripts/prerender.mjs). */
export function render(url: string): string {
  return renderToString(
    <StrictMode>
      <App location={url} />
    </StrictMode>
  );
}
