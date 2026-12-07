import { articles } from "./articles";
import { coding } from "./coding";
import { talks } from "./talks";

export interface Highlight {
  kind: "Project" | "Talk" | "Book";
  title: string;
  /** One short line of context, e.g. the event or publisher. */
  detail: string;
  url: string;
  linkLabel: string;
}

// Titles of the items featured on the home page. The cards are built from the
// existing data, so they stay in sync with the Coding, Speaking and Writing
// pages. A test fails if a title no longer matches.
export const HIGHLIGHT_TITLES = {
  project: "Portrait Studio",
  talk: "The Call Ended. The Conversation Didn't",
  book: "SAP UI Frameworks for Enterprise Developers: A Practical Guide",
};

function projectHighlight(): Highlight | undefined {
  const project = coding.find((p) => p.title === HIGHLIGHT_TITLES.project);
  const url = project?.githubUrl ?? project?.liveUrl;
  if (!project || !url) return undefined;
  return {
    kind: "Project",
    title: project.title,
    detail: project.description,
    url,
    linkLabel: project.githubUrl ? "View on GitHub" : "Visit website",
  };
}

function talkHighlight(): Highlight | undefined {
  const talk = talks.find((t) => t.title.startsWith(HIGHLIGHT_TITLES.talk));
  if (!talk) return undefined;
  const year = talk.date.slice(0, 4);
  const detail = `${talk.event}, ${talk.location}`.includes(year)
    ? `${talk.event}, ${talk.location}`
    : `${talk.event}, ${talk.location}, ${year}`;
  if (talk.recordingUrl) {
    return { kind: "Talk", title: talk.title, detail, url: talk.recordingUrl, linkLabel: "Watch recording" };
  }
  if (talk.slidesPath) {
    const url = `/${talk.slidesPath.replace(/^\/+/, "")}`;
    return { kind: "Talk", title: talk.title, detail, url, linkLabel: "View slides" };
  }
  return { kind: "Talk", title: talk.title, detail, url: "/speaking", linkLabel: "More talks" };
}

function bookHighlight(): Highlight | undefined {
  const book = articles.find((a) => a.isBook && a.title === HIGHLIGHT_TITLES.book);
  if (!book) return undefined;
  const year = book.date.slice(0, 4);
  return {
    kind: "Book",
    title: book.title,
    detail: book.publication ? `${book.publication}, ${year}` : year,
    url: book.externalUrl,
    linkLabel: "View book",
  };
}

export const highlights: Highlight[] = [projectHighlight(), talkHighlight(), bookHighlight()].filter(
  (h): h is Highlight => h !== undefined
);
