import { describe, it, expect } from "vitest";
import { buildFileSystem, createShell, slugify } from "@/lib/consoleShell";
import { talks } from "@/data/talks";
import { articles } from "@/data/articles";
import { coding } from "@/data/coding";

const newShell = () => createShell(buildFileSystem("https://iobert.me"));

describe("console shell", () => {
  it("slugifies titles to short, safe file names", () => {
    expect(slugify("The Call Ended. The Conversation Didn't")).toBe("the-call-ended-the-conversation-didn-t");
    expect(slugify("Über Gedächtnis")).toBe("uber-gedachtnis");
    expect(slugify("a ".repeat(60)).length).toBeLessThanOrEqual(48);
  });

  it("lists the root with directories marked by a slash", () => {
    expect(newShell().ls().split("\n")).toEqual([
      "about.md",
      "articles/",
      "contact.txt",
      "highlights.md",
      "projects/",
      "talks/",
    ]);
  });

  it("has one file per talk, article and project", () => {
    const shell = newShell();
    expect(shell.ls("talks/").split("\n")).toHaveLength(talks.length);
    expect(shell.ls("articles").split("\n")).toHaveLength(articles.length);
    expect(shell.ls("~/projects/").split("\n")).toHaveLength(coding.length);
  });

  it("changes directory and resolves relative paths", () => {
    const shell = newShell();
    expect(shell.cd("projects/")).toBe("~/projects");
    expect(shell.pwd()).toBe("~/projects");
    expect(shell.cat("../about.md")).toContain("Marius Obert");
    expect(shell.cd()).toBe("~");
    expect(shell.cd("about.md")).toBe("cd: about.md: Not a directory");
    expect(shell.cd("nope")).toBe("cd: nope: No such file or directory");
  });

  it("prints files and explains mistakes", () => {
    const shell = newShell();
    const firstTalk = shell.ls("talks").split("\n")[0];
    expect(shell.cat(`talks/${firstTalk}`)).toMatch(/^# /);
    expect(shell.cat("talks/")).toBe("cat: talks/: Is a directory");
    expect(shell.cat("missing.md")).toBe("cat: missing.md: No such file or directory");
    expect(shell.cat()).toContain("missing file name");
  });

  it("turns site paths into full links", () => {
    const highlightsFile = newShell().cat("highlights.md");
    expect(highlightsFile).not.toMatch(/^\/[a-z]/m);
  });
});
