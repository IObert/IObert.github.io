import { articles } from "@/data/articles";
import { talks } from "@/data/talks";
import { SITE_URL } from "@/lib/seo";

/**
 * Public summary of the newest content, published as /latest.json. The GitHub
 * profile README (IObert/IObert) fetches it daily to update its "Latest
 * writing" and "Where I'm speaking next" sections. Changing field names breaks
 * that consumer, so only add fields.
 */
export interface LatestFeed {
  version: 1;
  /** Build date ("YYYY-MM-DD"); "upcoming" is relative to this day. */
  generatedAt: string;
  site: string;
  /** Newest first, nothing dated after generatedAt. */
  latestWriting: {
    title: string;
    url: string;
    date: string;
    publication: string | null;
    language: "en" | "de";
    isBook: boolean;
  }[];
  /** Soonest first, including talks on generatedAt. */
  upcomingTalks: {
    title: string;
    event: string;
    eventUrl: string | null;
    location: string;
    date: string;
    language: "en" | "de";
    isPodcast: boolean;
  }[];
}

const WRITING_LIMIT = 5;

export function buildLatestFeed(today: string): LatestFeed {
  const latestWriting = articles
    .filter((article) => article.date <= today)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, WRITING_LIMIT)
    .map((article) => ({
      title: article.title,
      url: article.externalUrl,
      date: article.date,
      publication: article.publication ?? null,
      language: article.language,
      isBook: article.isBook ?? false,
    }));

  const upcomingTalks = talks
    .filter((talk) => talk.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((talk) => ({
      title: talk.title,
      event: talk.event,
      eventUrl: talk.eventUrl ?? null,
      location: talk.location,
      date: talk.date,
      language: talk.language,
      isPodcast: talk.isPodcast ?? false,
    }));

  return { version: 1, generatedAt: today, site: SITE_URL, latestWriting, upcomingTalks };
}
