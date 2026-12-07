import { describe, it, expect } from "vitest";
import { highlights } from "@/data/highlights";

describe("Home page highlights", () => {
  it("finds all three featured items in the data", () => {
    expect(highlights.map((h) => h.kind)).toEqual(["Project", "Talk", "Book"]);
    for (const h of highlights) {
      expect(h.url).toMatch(/^(https:\/\/|\/)/);
    }
  });
});
