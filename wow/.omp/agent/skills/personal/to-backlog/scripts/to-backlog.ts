#!/usr/bin/env bun
// to-backlog: write a backlog item into mourningstar's backlog, one markdown
// file per item, recording the conversation and the project it came from.
//
//   bun to-backlog.ts add --title "Fix the flaky login test" --stage research|spec|implement --summary "<one line>" [--dir <project dir>] [--body-file path|-]
//   bun to-backlog.ts list
//
// Run it from the directory the conversation runs in: that is how the
// transcript is found. --dir names the project the item belongs to and
// defaults to the same directory. --conversation overrides the transcript.
//
// The backlog is $MS_BACKLOG_DIR, else ~/mourningstar/state/backlog.
// Adding the same title from the same conversation twice writes nothing.

import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { basename, dirname, join, relative, resolve } from "node:path";
import { parseArgs } from "node:util";

const home = homedir();
const backlog = process.env.MS_BACKLOG_DIR || join(home, "mourningstar", "state", "backlog");

type Origin = { harness: string; conversation: string };

// The current conversation is the newest transcript for this directory. Both
// harnesses append to the live transcript on every turn, so the newest file
// is this session's unless two sessions share the directory.
function origin(cwd: string): Origin {
  if (process.env.OMPCODE) {
    const rel = relative(home, cwd);
    const dir = join(home, ".omp", "agent", "sessions", rel.startsWith("..") ? cwd.replaceAll("/", "-") : "-" + rel.replaceAll("/", "-"));
    return { harness: "omp", conversation: newest(dir) };
  }
  if (process.env.CLAUDECODE) {
    const dir = join(home, ".claude", "projects", cwd.replace(/[/.]/g, "-"));
    return { harness: "claude", conversation: newest(dir) };
  }
  return { harness: "unknown", conversation: "" };
}

function newest(dir: string): string {
  if (!existsSync(dir)) return "";
  let best = "";
  let bestTime = 0;
  for (const name of readdirSync(dir)) {
    if (!name.endsWith(".jsonl")) continue;
    const p = join(dir, name);
    const t = statSync(p).mtimeMs;
    if (t > bestTime) [best, bestTime] = [p, t];
  }
  return best;
}

function git(cwd: string, ...args: string[]): string {
  const r = Bun.spawnSync(["git", "-C", cwd, ...args], { stderr: "ignore" });
  return r.exitCode === 0 ? r.stdout.toString().trim() : "";
}

// owner/name from the origin remote, for SSH and HTTPS URLs.
function repoName(cwd: string): string {
  const url = git(cwd, "remote", "get-url", "origin");
  const m = url.match(/[:/]([^/:]+\/[^/]+?)(\.git)?$/);
  return m ? m[1] : "";
}

// Values are written as YAML double-quoted strings, which is JSON string
// syntax, so Obsidian reads a title with a colon in it. Older items have
// bare values; both are read.
function frontmatter(text: string): Record<string, string> {
  const m = text.match(/^---\n([\s\S]*?)\n---/);
  const out: Record<string, string> = {};
  for (const line of m ? m[1].split("\n") : []) {
    const i = line.indexOf(": ");
    if (i <= 0) continue;
    const raw = line.slice(i + 2);
    let value = raw;
    if (raw.startsWith('"')) {
      try {
        value = JSON.parse(raw);
      } catch {}
    }
    out[line.slice(0, i)] = value;
  }
  return out;
}

function items(): { file: string; meta: Record<string, string> }[] {
  if (!existsSync(backlog)) return [];
  return readdirSync(backlog)
    .filter((n) => n.endsWith(".md"))
    .sort()
    .map((n) => ({ file: join(backlog, n), meta: frontmatter(readFileSync(join(backlog, n), "utf8")) }));
}

function add() {
  const { values } = parseArgs({
    args: process.argv.slice(3),
    options: {
      title: { type: "string" },
      dir: { type: "string" },
      conversation: { type: "string" },
      "body-file": { type: "string" },
      stage: { type: "string" },
      summary: { type: "string" },
    },
  });
  // Frontmatter is read back as one `key: value` per line, so every value
  // is flattened to a single line.
  const title = (values.title ?? "").replace(/\s+/g, " ").trim();
  if (!title) throw new Error("--title is required");
  // stage is the first action the item needs in mourningstar; each later
  // action stays locked until the one before it is approved.
  const stage = values.stage ?? "research";
  if (!["research", "spec", "implement"].includes(stage)) throw new Error("--stage must be research, spec or implement");
  const summary = (values.summary ?? "").replace(/\s+/g, " ").trim();
  if (!summary) throw new Error("--summary is required");
  const bodyFile = values["body-file"];
  const body = bodyFile === "-" ? readFileSync(0, "utf8") : bodyFile ? readFileSync(bodyFile, "utf8") : "";

  const session = process.cwd();
  const from = origin(session);
  if (values.conversation) from.conversation = resolve(values.conversation);

  const target = resolve(values.dir ?? session);
  if (!existsSync(target) || !statSync(target).isDirectory()) throw new Error(`--dir ${target} is not a directory`);
  const top = git(target, "rev-parse", "--show-toplevel") || target;
  // A worktree or submodule is named after the repository it belongs to:
  // the git common dir is <checkout>/.git, or .git/modules/<name>.
  const common = git(top, "rev-parse", "--path-format=absolute", "--git-common-dir");
  const project = common ? (basename(common) === ".git" ? basename(dirname(common)) : basename(common)) : basename(top);

  const dup = items().find((t) => t.meta.title === title && t.meta.conversation === from.conversation);
  if (dup) {
    console.log(`exists ${dup.file}`);
    return;
  }

  const now = new Date();
  const stamp = now.toISOString().replace(/[-:]/g, "").replace(/\..*$/, "").replace("T", "-");
  mkdirSync(backlog, { recursive: true });
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 48) || "item";
  const file = join(backlog, `${stamp}-${slug}.md`);
  const meta = {
    title,
    status: "todo",
    stage,
    summary,
    project,
    dir: top,
    repo: repoName(top),
    branch: git(top, "branch", "--show-current"),
    harness: from.harness,
    conversation: from.conversation,
    created: now.toISOString(),
  };
  const head = Object.entries(meta).map(([k, v]) => `${k}: ${JSON.stringify(v.replace(/\s+/g, " ").trim())}`).join("\n");
  writeFileSync(file, `---\n${head}\n---\n\n${body.trim()}\n`, { flag: "wx" });
  console.log(`wrote ${file}`);
  if (!from.conversation) console.log(`warning: no conversation transcript found for ${session}`);
}

function list() {
  for (const { file, meta } of items()) {
    if (meta.status === "done") continue;
    console.log(`${meta.status}\t${meta.stage || "research"}\t${meta.project}\t${meta.title}\t${file}`);
  }
}

const cmd = process.argv[2];
if (cmd === "add") add();
else if (cmd === "list") list();
else {
  console.error("usage: to-backlog.ts add --title <title> --stage research|spec|implement --summary <line> [--dir <project dir>] [--body-file path|-] | list");
  process.exit(2);
}
