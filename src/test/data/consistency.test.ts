import { describe, it, expect } from "vitest";
import { articles } from "@/data/articles";
import { coding } from "@/data/coding";
import { talks } from "@/data/talks";

// Tags that differ only in case or punctuation ("Node.js" / "NodeJS") count
// as duplicates.
const normalize = (tag: string) => tag.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");

function duplicates(items: { title: string; tags: string[] }[]): string[] {
  return items.flatMap(({ title, tags }) => {
    const seen = new Set<string>();
    return tags.filter((tag) => {
      const key = normalize(tag);
      const dup = seen.has(key);
      seen.add(key);
      return dup;
    }).map((tag) => `${title}: ${tag}`);
  });
}

describe("No duplicate tags", () => {
  it("articles", () => {
    expect(duplicates(articles)).toEqual([]);
  });

  it("talks", () => {
    expect(duplicates(talks)).toEqual([]);
  });

  it("coding projects, across tech stack and tags (both are shown)", () => {
    const items = coding.map((p) => ({ title: p.title, tags: [...p.techStack, ...p.tags] }));
    expect(duplicates(items)).toEqual([]);
  });
});

// Dates are compared as strings (upcoming vs. past) and formatted in UTC, so
// they must be ISO "YYYY-MM-DD".
describe("Dates are YYYY-MM-DD", () => {
  const iso = /^\d{4}-\d{2}-\d{2}$/;

  it.each([
    ["talks", talks],
    ["articles", articles],
  ] as const)("%s", (_, items) => {
    expect(items.filter((item) => !iso.test(item.date)).map((item) => item.title)).toEqual([]);
  });
});
