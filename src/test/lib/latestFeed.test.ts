import { describe, it, expect } from "vitest";
import { buildLatestFeed } from "@/lib/latestFeed";
import { talks } from "@/data/talks";

// /latest.json is consumed by the GitHub profile README workflow
// (IObert/IObert). Keep its shape stable.
describe("latest.json feed", () => {
  const today = "2026-12-07";
  const feed = buildLatestFeed(today);

  it("has the stable top-level shape", () => {
    expect(Object.keys(feed)).toEqual(["version", "generatedAt", "site", "latestWriting", "upcomingTalks"]);
    expect(feed.version).toBe(1);
    expect(feed.generatedAt).toBe(today);
  });

  it("lists up to five articles, newest first, none in the future", () => {
    const dates = feed.latestWriting.map((a) => a.date);
    expect(dates.length).toBeGreaterThan(0);
    expect(dates.length).toBeLessThanOrEqual(5);
    expect([...dates].sort().reverse()).toEqual(dates);
    expect(dates.every((d) => d <= today)).toBe(true);
    for (const article of feed.latestWriting) {
      expect(article.url).toMatch(/^https:\/\//);
    }
  });

  it("lists upcoming talks soonest first, including today", () => {
    const expected = talks.filter((t) => t.date >= today).map((t) => t.date).sort();
    expect(feed.upcomingTalks.map((t) => t.date)).toEqual(expected);
    expect(buildLatestFeed("2026-12-02").upcomingTalks[0].date).toBe("2026-12-02");
  });

  it("is empty, not missing, when no talk is scheduled", () => {
    expect(buildLatestFeed("2999-01-01").upcomingTalks).toEqual([]);
  });
});
