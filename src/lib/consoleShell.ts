// Easter egg: browse the site from the browser's DevTools console like a
// terminal. Commands are getters on window, so they run without parentheses
// (`whoami`, `ls`), and arguments are tagged template literals (ls`talks/`).

import { articles } from "@/data/articles";
import { coding } from "@/data/coding";
import { highlights } from "@/data/highlights";
import { profile, socialLinks, speakerBio } from "@/data/profile";
import { talks } from "@/data/talks";

type Dir = { [name: string]: Dir | string };

const language = (lang: "en" | "de") => lang.toUpperCase();

/** "The Call Ended. The Conversation" -> "the-call-ended-the-conversation" */
export function slugify(text: string, max = 48): string {
  const slug = text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  if (slug.length <= max) return slug;
  const cut = slug.slice(0, max);
  return cut.slice(0, cut.lastIndexOf("-") > 0 ? cut.lastIndexOf("-") : max);
}

/** File names must be unique in a directory, so a repeat gets "-2", "-3"... */
function addFile(dir: Dir, base: string, ext: string, content: string) {
  let name = `${base}${ext}`;
  for (let i = 2; name in dir; i++) name = `${base}-${i}${ext}`;
  dir[name] = content;
}

const lines = (...parts: (string | false | undefined)[]) =>
  parts.filter((p) => p !== false && p !== undefined).join("\n");

/** The site as a read-only file tree. `origin` turns site paths into full links. */
export function buildFileSystem(origin: string): Dir {
  const absolute = (url: string) => (url.startsWith("/") ? `${origin}${url}` : url);

  const talksDir: Dir = {};
  for (const t of [...talks].sort((a, b) => b.date.localeCompare(a.date))) {
    addFile(
      talksDir,
      `${t.date}-${slugify(t.title)}`,
      ".md",
      lines(
        `# ${t.title}`,
        `${t.event} · ${t.location} · ${t.date} · ${language(t.language)}`,
        `tags: ${t.tags.join(", ")}`,
        "",
        t.abstract,
        "",
        t.recordingUrl && `${t.isPodcast ? "listen" : "watch"}: ${t.recordingUrl}`,
        t.slidesPath && `slides: ${absolute(`/${t.slidesPath.replace(/^\/+/, "")}`)}`,
        t.eventUrl && `event: ${t.eventUrl}`,
      ).trimEnd(),
    );
  }

  const articlesDir: Dir = {};
  for (const a of [...articles].sort((x, y) => y.date.localeCompare(x.date))) {
    addFile(
      articlesDir,
      `${a.date}-${slugify(a.title)}`,
      ".md",
      lines(
        `# ${a.title}`,
        [a.publication, a.date, language(a.language)].filter(Boolean).join(" · "),
        `tags: ${a.tags.join(", ")}`,
        "",
        `${a.isBook ? "buy" : "read"}: ${a.externalUrl}`,
      ),
    );
  }

  const projectsDir: Dir = {};
  for (const p of coding) {
    addFile(
      projectsDir,
      slugify(p.title),
      ".md",
      lines(
        `# ${p.title}`,
        `${p.status} · ${p.role.join(" & ")}`,
        `stack: ${p.techStack.join(", ")}`,
        "",
        p.description,
        "",
        p.githubUrl && `github: ${p.githubUrl}`,
        p.liveUrl && `live: ${p.liveUrl}`,
      ).trimEnd(),
    );
  }

  return {
    "about.md": lines(`# ${profile.name}`, "", speakerBio),
    articles: articlesDir,
    "contact.txt": lines(
      `email: ${profile.email}`,
      ...socialLinks.map((s) => `${s.name.toLowerCase()}: ${s.url}`),
    ),
    "highlights.md": highlights
      .map((h) => lines(`## ${h.kind}: ${h.title}`, h.detail, absolute(h.url)))
      .join("\n\n"),
    projects: projectsDir,
    talks: talksDir,
  };
}

const HELP = `Browse this site like a terminal. Type a command and press Enter.

  help              show this help
  whoami            who runs this site
  ls                list the current directory, or ls\`talks/\`
  cd\`talks/\`        change directory (cd alone goes back to ~)
  pwd               print the working directory
  cat\`about.md\`     print a file

Arguments go in backticks. Try: ls\`projects/\` or cat\`highlights.md\``;

/**
 * The shell: a working directory and commands that return their output as
 * text. Kept free of window and console so it can be tested.
 */
export function createShell(root: Dir) {
  let cwd: string[] = [];

  /** Resolve a path ("talks/", "../about.md", "~/projects") from the cwd. */
  const resolve = (path: string): string[] | null => {
    const trimmed = path.trim();
    const absolute = trimmed.startsWith("/") || trimmed.startsWith("~");
    const parts = absolute ? [] : [...cwd];
    for (const part of trimmed.replace(/^~/, "").split("/")) {
      if (part === "" || part === ".") continue;
      if (part === "..") parts.pop();
      else parts.push(part);
    }
    return parts;
  };

  const lookup = (parts: string[]): Dir | string | undefined => {
    let node: Dir | string = root;
    for (const part of parts) {
      if (typeof node === "string" || !(part in node)) return undefined;
      node = node[part];
    }
    return node;
  };

  const display = (parts: string[]) => (parts.length ? `~/${parts.join("/")}` : "~");

  const list = (dir: Dir) =>
    Object.keys(dir)
      .sort()
      .map((name) => (typeof dir[name] === "string" ? name : `${name}/`))
      .join("\n");

  const commands = {
    help: () => HELP,
    whoami: () =>
      `marius: ${profile.jobTitle} at ${profile.employer}, ${profile.city}. More in cat\`about.md\``,
    pwd: () => display(cwd),
    ls: (path = "") => {
      const parts = resolve(path);
      const node = parts && lookup(parts);
      if (node === undefined || parts === null) return `ls: ${path}: No such file or directory`;
      return typeof node === "string" ? parts[parts.length - 1] : list(node);
    },
    cd: (path = "") => {
      const parts = resolve(path || "~");
      const node = parts && lookup(parts);
      if (node === undefined || parts === null) return `cd: ${path}: No such file or directory`;
      if (typeof node === "string") return `cd: ${path}: Not a directory`;
      cwd = parts;
      return display(cwd);
    },
    cat: (path = "") => {
      if (!path.trim()) return "cat: missing file name. Try cat`about.md`";
      const parts = resolve(path);
      const node = parts && lookup(parts);
      if (node === undefined) return `cat: ${path}: No such file or directory`;
      if (typeof node !== "string") return `cat: ${path}: Is a directory`;
      return node;
    },
    sudo: () => "marius is not in the sudoers file. This incident will be reported.",
  };

  return commands;
}

export type ShellCommand = keyof ReturnType<typeof createShell>;

/** Commands that take an argument: bare `ls` runs with none, ls`x` with one. */
const WITH_ARGUMENT: ShellCommand[] = ["ls", "cd", "cat"];
const WITHOUT_ARGUMENT: ShellCommand[] = ["help", "whoami", "pwd", "sudo"];

let installed = false;

/** Define the commands as globals. Only in the browser, and only once. */
export function installConsoleShell(win: Window = window) {
  if (installed) return;
  installed = true;

  const shell = createShell(buildFileSystem(win.location.origin));
  const print = (text: string) => console.log(text);
  const define = (name: string, get: () => unknown) => {
    // Never replace something the page or browser already defines.
    if (name in win) return;
    Object.defineProperty(win, name, { get, configurable: true });
  };

  for (const name of WITHOUT_ARGUMENT) {
    define(name, () => {
      print(shell[name]());
      return undefined;
    });
  }

  for (const name of WITH_ARGUMENT) {
    define(name, () => {
      // The getter can't know whether it is called next (ls`talks/`) or not
      // (ls). If nothing calls the returned function before the console's
      // evaluation finishes, run the command without an argument.
      let called = false;
      queueMicrotask(() => {
        if (!called) print(shell[name]());
      });
      const run = (strings?: TemplateStringsArray | string, ...values: unknown[]) => {
        called = true;
        const arg =
          typeof strings === "string"
            ? strings
            : strings
              ? String.raw({ raw: strings.raw }, ...values)
              : "";
        print(shell[name](arg));
      };
      // A bound function shows up in the console as a short "ƒ ()".
      return run.bind(null);
    });
  }
}
