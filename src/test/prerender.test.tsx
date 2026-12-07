import { describe, it, expect, vi, afterEach } from "vitest";
import { act } from "@testing-library/react";
import { hydrateRoot, type Root } from "react-dom/client";
import App from "@/App";
import { render } from "@/entry-server";
import { PRERENDERED_PAGES, NOT_FOUND_PAGE, renderHeadTags } from "@/lib/seo";

// Each route is prerendered to static HTML at build time and hydrated in the
// browser. A mismatch between the two makes React discard the server HTML and
// log an error, so check that every route hydrates cleanly.
describe("prerendered pages", () => {
  let root: Root | undefined;

  afterEach(() => {
    act(() => root?.unmount());
    root = undefined;
    document.body.innerHTML = "";
    vi.restoreAllMocks();
  });

  it.each([...PRERENDERED_PAGES, NOT_FOUND_PAGE].map((p) => [p.path]))(
    "%s renders content and hydrates without mismatches",
    async (path) => {
      const html = render(path);
      expect(html.length).toBeGreaterThan(500);

      const container = document.createElement("div");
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

      expect(recoverableErrors).toEqual([]);
      const hydrationErrors = consoleError.mock.calls.filter((args) =>
        String(args[0]).toLowerCase().includes("hydrat")
      );
      expect(hydrationErrors).toEqual([]);
    }
  );

  it("writes page-specific head tags", () => {
    const head = renderHeadTags({
      path: "/speaking",
      title: 'Talks & "Slides"',
      description: "<desc>",
    });
    expect(head).toContain("<title>Talks &amp; &quot;Slides&quot;</title>");
    expect(head).toContain('<link rel="canonical" href="https://iobert.me/speaking" />');
    expect(head).toContain('content="&lt;desc&gt;"');
  });
});
