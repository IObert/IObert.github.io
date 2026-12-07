import { describe, it, expect, vi, afterEach } from "vitest";
import { act, screen, within } from "@testing-library/react";
import { hydrateRoot, type Root } from "react-dom/client";
import App from "@/App";
import { render } from "@/entry-server";
import { localToday } from "@/hooks/useToday";
import { PRERENDERED_PAGES, NOT_FOUND_PAGE, PAGES, renderHeadTags } from "@/lib/seo";
import { talks } from "@/data/talks";

let root: Root | undefined;

/** Prerender `path` for `renderDate`, then hydrate it like the browser does. */
async function prerenderAndHydrate(path: string, renderDate: string) {
  const html = render(path, renderDate);
  const container = document.createElement("div");
  container.id = "root";
  container.dataset.renderDate = renderDate;
  container.innerHTML = html;
  document.body.appendChild(container);
  window.history.pushState({}, "", path);

  const recoverableErrors: unknown[] = [];
  const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
  await act(async () => {
    root = hydrateRoot(container, <App />, {
      onRecoverableError: (error) => recoverableErrors.push(error),
    });
  });
  const hydrationErrors = consoleError.mock.calls.filter((args) =>
    String(args[0]).toLowerCase().includes("hydrat")
  );
  return { html, recoverableErrors, hydrationErrors };
}

// Each route is prerendered to static HTML at build time and hydrated in the
// browser. A mismatch between the two makes React discard the server HTML and
// log an error, so check that every route hydrates cleanly.
describe("prerendered pages", () => {
  afterEach(() => {
    act(() => root?.unmount());
    root = undefined;
    document.body.innerHTML = "";
    vi.restoreAllMocks();
  });

  it.each([...PRERENDERED_PAGES, NOT_FOUND_PAGE].map((p) => [p.path]))(
    "%s renders content and hydrates without mismatches",
    async (path) => {
      const result = await prerenderAndHydrate(path, localToday());
      expect(result.html.length).toBeGreaterThan(500);
      expect(result.recoverableErrors).toEqual([]);
      expect(result.hydrationErrors).toEqual([]);
    }
  );

  it("a stale build still hydrates cleanly, then shows today's upcoming/past split", async () => {
    // Built long ago: back then every talk was still upcoming.
    const result = await prerenderAndHydrate("/speaking", "2000-01-01");
    expect(result.html).not.toContain(">Past</h2>");
    expect(result.recoverableErrors).toEqual([]);
    expect(result.hydrationErrors).toEqual([]);

    // After hydration the page uses the visitor's date.
    const today = localToday();
    const pastCount = talks.filter((talk) => talk.date < today).length;
    expect(pastCount).toBeGreaterThan(0);
    const pastHeading = screen.getByRole("heading", { level: 2, name: "Past" });
    const pastGrid = pastHeading.nextElementSibling as HTMLElement;
    expect(within(pastGrid).getAllByRole("heading", { level: 3 })).toHaveLength(pastCount);
  });
});

describe("head tags", () => {
  it("writes page-specific, escaped head tags", () => {
    const head = renderHeadTags({
      path: "/speaking",
      title: 'Talks & "Slides"',
      description: "<desc>",
    });
    expect(head).toContain("<title>Talks &amp; &quot;Slides&quot;</title>");
    expect(head).toContain('<link rel="canonical" href="https://iobert.me/speaking" />');
    expect(head).toContain('content="&lt;desc&gt;"');
  });

  it("adds Person JSON-LD to the home page only", () => {
    const head = renderHeadTags(PAGES.home);
    const json = head.match(/<script type="application\/ld\+json" id="ld-json">(.*?)<\/script>/)?.[1];
    expect(JSON.parse(json!)).toMatchObject({
      "@type": "Person",
      name: "Marius Obert",
      jobTitle: "Developer Evangelist",
      worksFor: { name: "Twilio" },
      address: { addressLocality: "Munich" },
      sameAs: [
        "https://github.com/IObert/",
        "https://x.com/IObert_/",
        "https://www.linkedin.com/in/mariusobert/",
      ],
    });
    expect(renderHeadTags(PAGES.speaking)).not.toContain("ld+json");
  });
});
