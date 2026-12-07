/* eslint-disable react-refresh/only-export-components -- build-time entry, never hot-reloaded */
import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import App from "./App";
import { setRenderDate } from "./hooks/useToday";

export { PRERENDERED_PAGES, NOT_FOUND_PAGE, SITE_URL, renderHeadTags } from "./lib/seo";
export { localToday } from "./hooks/useToday";
export { buildLatestFeed } from "./lib/latestFeed";

/**
 * Render the app for one URL to static HTML (used by scripts/prerender.mjs).
 * `today` ("YYYY-MM-DD") drives date-dependent content and must also be
 * written to the root element as data-render-date, so hydration matches.
 */
export function render(url: string, today: string): string {
  setRenderDate(today);
  return renderToString(
    <StrictMode>
      <App location={url} />
    </StrictMode>
  );
}
