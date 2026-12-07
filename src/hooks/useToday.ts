import { useSyncExternalStore } from "react";

/** Today's date in the visitor's timezone, as "YYYY-MM-DD". */
export function localToday(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

// The date the prerendered HTML was generated with. The prerenderer sets it on
// the server and writes it to <div id="root" data-render-date="...">.
let serverRenderDate: string | undefined;

export function setRenderDate(date: string) {
  serverRenderDate = date;
}

function getServerSnapshot(): string {
  // On the server: the date set by the prerenderer. In the browser, during
  // hydration: the date the HTML was rendered with.
  if (serverRenderDate) return serverRenderDate;
  if (typeof document === "undefined") return localToday();
  return document.getElementById("root")?.dataset.renderDate ?? localToday();
}

const subscribe = () => () => {};

/**
 * Today's date for date-dependent rendering (e.g. upcoming vs. past talks).
 *
 * Prerendered HTML is frozen at build time. During hydration this returns the
 * build date, so the browser's first render matches the HTML exactly. React
 * then re-renders with the visitor's real date, so a stale build never shows
 * an outdated split to a visitor.
 */
export function useToday(): string {
  return useSyncExternalStore(subscribe, localToday, getServerSnapshot);
}
