#!/usr/bin/env bun
// Helper for the zettelkast skill.
//
//   bun zk.ts vault [--init] [--cwd DIR]   print the project vault; --init creates docs/ideas/
//   bun zk.ts ids <n> [--cwd DIR]          print n free YYYYMMDDHHmm note IDs
//   bun zk.ts lint [--cwd DIR] [--today YYYY-MM-DD]
//
// The vault is <project>/docs, where <project> is the first directory under
// $HOME on the path to the working directory.

import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, realpathSync } from "node:fs";
import { basename, dirname, isAbsolute, join, relative, sep } from "node:path";

const SKILL_DIR = dirname(import.meta.dir);
const RELATIONS = ["supports", "contradicts", "extends", "example-of", "answers", "part-of"];
const TYPES = ["note", "index", "proposal", "research"];
const MATURITY = ["seedling", "budding", "evergreen"];
const STATUS = ["captured", "shaping", "ready", "active", "parked", "done", "dropped"];
const SCOPE = ["personal", "repo", "multi-repo", "company"];
const REQUIRED: Record<string, string[]> = {
  note: ["id", "type", "title", "maturity", "created", "updated"],
  index: ["type", "title", "created", "updated"],
  proposal: ["id", "type", "title", "status", "scope", "research", "created", "tended"],
  research: ["type", "title", "proposal", "created", "updated"],
};
const LINK_SECTION: Record<string, string> = { note: "Links", index: "Links", proposal: "Evidence" };
const STALE_SEEDLING_DAYS = 30;
const STALE_ACTIVE_DAYS = 14;

function fail(message: string, code = 2): never {
  console.error(`zk: ${message}`);
  process.exit(code);
}

function flag(args: string[], name: string): string | undefined {
  const i = args.indexOf(name);
  if (i === -1) return undefined;
  const value = args[i + 1];
  if (value === undefined || value.startsWith("--")) fail(`${name} needs a value`);
  args.splice(i, 2);
  return value;
}

function workingDir(explicit?: string): string {
  if (explicit) return explicit;
  const pwd = process.env.PWD;
  const cwd = process.cwd();
  // Prefer the logical path, so a symlinked directory resolves to the project the user typed.
  if (pwd && existsSync(pwd) && realpathSync(pwd) === realpathSync(cwd)) return pwd;
  return cwd;
}

function resolveVault(cwd: string): { project: string; vault: string } {
  const home = process.env.HOME;
  if (!home) fail("HOME is not set");
  const rel = relative(home, cwd);
  if (rel === "" || rel.startsWith("..") || isAbsolute(rel)) {
    fail(`${cwd} is not inside a project directory under ${home}. Ask which project to use.`);
  }
  const project = join(home, rel.split(sep)[0]);
  return { project, vault: join(project, "docs") };
}

function cmdVault(args: string[]) {
  const init = args.includes("--init");
  const { project, vault } = resolveVault(workingDir(flag(args, "--cwd")));
  console.log(`project: ${project}`);
  console.log(`vault: ${vault}`);
  console.log(`ideas: ${join(vault, "ideas")}`);
  if (!init) return;
  const created: string[] = [];
  for (const dir of ["", "ideas", "ideas/notes", "ideas/proposals", "ideas/proposals/completed"]) {
    const path = join(vault, dir);
    if (!existsSync(path)) {
      mkdirSync(path);
      created.push(path);
    }
  }
  const base = join(vault, "ideas", "ideas.base");
  if (!existsSync(base)) {
    copyFileSync(join(SKILL_DIR, "templates", "ideas.base"), base);
    created.push(base);
  }
  console.log(created.length ? created.map((p) => `created: ${p}`).join("\n") : "created: nothing");
}

type Doc = {
  path: string; // relative to the vault
  name: string; // file name without .md
  props: Record<string, unknown>;
  body: string;
  fmError?: string;
};

function walk(dir: string, out: string[] = []): string[] {
  if (!existsSync(dir)) return out;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".")) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

function parse(vault: string, file: string): Doc {
  const text = readFileSync(file, "utf8");
  const doc: Doc = { path: relative(vault, file), name: basename(file, ".md"), props: {}, body: text };
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) return doc;
  doc.body = text.slice(match[0].length);
  try {
    const parsed = Bun.YAML.parse(match[1]);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) doc.props = parsed as Record<string, unknown>;
  } catch (e) {
    doc.fmError = (e as Error).message;
  }
  return doc;
}

function stripCode(text: string): string {
  return text.replace(/```[\s\S]*?```/g, "").replace(/`[^`\n]*`/g, "");
}

const WIKILINK = /\[\[([^\]|#^]+)(?:[#^][^\]|]*)?(?:\|[^\]]*)?\]\]/g;

function linkTargets(text: string): string[] {
  return [...stripCode(text).matchAll(WIKILINK)].map((m) => m[1].trim());
}

function propLinks(props: Record<string, unknown>): string[] {
  const out: string[] = [];
  const visit = (v: unknown) => {
    if (typeof v === "string") out.push(...linkTargets(v));
    else if (Array.isArray(v)) v.forEach(visit);
  };
  Object.values(props).forEach(visit);
  return out;
}

function section(body: string, heading: string): string[] | undefined {
  const lines = body.split(/\r?\n/);
  const start = lines.findIndex((l) => l.trim() === `## ${heading}`);
  if (start === -1) return undefined;
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((l) => /^#{1,2} /.test(l));
  return end === -1 ? rest : rest.slice(0, end);
}

function asDate(v: unknown): Date | undefined {
  if (v instanceof Date) return v;
  if (typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v)) return new Date(`${v}T00:00:00Z`);
  return undefined;
}

function daysBetween(a: Date, b: Date): number {
  return Math.floor((b.getTime() - a.getTime()) / 86_400_000);
}

function cmdIds(args: string[]) {
  const count = Number(args[0] ?? "1");
  if (!Number.isInteger(count) || count < 1) fail("ids needs a positive whole number");
  const { vault } = resolveVault(workingDir(flag(args, "--cwd")));
  const taken = new Set<string>();
  for (const file of walk(join(vault, "ideas"))) {
    const prefix = basename(file).match(/^(\d{12})/);
    if (prefix) taken.add(prefix[1]);
    if (file.endsWith(".md")) {
      const id = parse(vault, file).props.id;
      if (id !== undefined) taken.add(String(id));
    }
  }
  const t = new Date();
  t.setSeconds(0, 0);
  const pad = (n: number) => String(n).padStart(2, "0");
  const ids: string[] = [];
  while (ids.length < count) {
    const id = `${t.getFullYear()}${pad(t.getMonth() + 1)}${pad(t.getDate())}${pad(t.getHours())}${pad(t.getMinutes())}`;
    if (!taken.has(id)) ids.push(id);
    t.setMinutes(t.getMinutes() + 1);
  }
  console.log(ids.join("\n"));
}

function cmdLint(args: string[]) {
  const todayFlag = flag(args, "--today");
  const today = todayFlag ? asDate(todayFlag) : new Date();
  if (!today) fail("--today must be YYYY-MM-DD");
  const { vault } = resolveVault(workingDir(flag(args, "--cwd")));
  const ideas = join(vault, "ideas");
  if (!existsSync(ideas)) fail(`${ideas} does not exist. Run: bun zk.ts vault --init`);

  const errors: string[] = [];
  const warnings: string[] = [];
  const err = (d: Doc | string, m: string) => errors.push(`ERROR ${typeof d === "string" ? d : d.path}: ${m}`);
  const warn = (d: Doc, m: string) => warnings.push(`WARN  ${d.path}: ${m}`);

  // Link targets resolve across the whole vault, as in Obsidian.
  const allFiles = walk(vault);
  const byName = new Map<string, string[]>();
  const targets = new Set<string>();
  for (const file of allFiles) {
    const rel = relative(vault, file);
    const key = file.endsWith(".md") ? basename(file, ".md") : basename(file);
    byName.set(key, [...(byName.get(key) ?? []), rel]);
    targets.add(key);
    targets.add(file.endsWith(".md") ? rel.slice(0, -3) : rel);
  }
  for (const [name, paths] of byName) {
    const inIdeas = paths.find((p) => p.startsWith(`ideas${sep}`));
    if (paths.length > 1 && inIdeas) err(inIdeas, `file name "${name}" is not unique: ${paths.join(", ")}`);
  }

  const docs = allFiles.filter((f) => f.endsWith(".md")).map((f) => parse(vault, f));
  const byKey = new Map(docs.map((d) => [d.name, d]));
  const resolve = (target: string) => byKey.get(target) ?? byKey.get(basename(target));
  const incoming = new Map<string, number>();
  for (const d of docs) {
    for (const t of [...linkTargets(d.body), ...propLinks(d.props)]) {
      const hit = resolve(t);
      if (hit && hit !== d) incoming.set(hit.name, (incoming.get(hit.name) ?? 0) + 1);
    }
  }

  const ids = new Map<string, string>();
  for (const d of docs.filter((x) => x.path.startsWith(`ideas${sep}`))) {
    if (d.fmError) {
      err(d, `frontmatter is not valid YAML: ${d.fmError}`);
      continue;
    }
    const type = d.props.type;
    if (type === undefined) continue; // not a zettelkast file
    if (typeof type !== "string" || !TYPES.includes(type)) {
      err(d, `type "${type}" is not one of ${TYPES.join(", ")}`);
      continue;
    }
    for (const key of REQUIRED[type]) {
      const v = d.props[key];
      if (v === undefined || v === null || v === "") err(d, `missing property "${key}"`);
    }

    const parts = d.path.split(sep);
    const folder = parts.slice(0, -1).join("/");
    if ((type === "note" || type === "index") && folder !== "ideas/notes") err(d, `${type} belongs in ideas/notes/`);
    if ((type === "proposal" || type === "research") && !["ideas/proposals", "ideas/proposals/completed"].includes(folder)) {
      err(d, `${type} belongs in ideas/proposals/ or ideas/proposals/completed/`);
    }

    if ((type === "note" || type === "proposal") && d.props.id !== undefined) {
      const id = String(d.props.id);
      if (!/^\d{12}$/.test(id)) err(d, `id "${id}" is not YYYYMMDDHHmm`);
      else {
        if (!d.name.startsWith(`${id}-`)) err(d, `file name does not start with its id ${id}-`);
        const other = ids.get(id);
        if (other) err(d, `id ${id} is also used by ${other}`);
        else ids.set(id, d.path);
      }
    }
    if (type === "note" && d.props.maturity !== undefined && !MATURITY.includes(String(d.props.maturity))) {
      err(d, `maturity "${d.props.maturity}" is not one of ${MATURITY.join(", ")}`);
    }
    if (type === "index" && d.name !== "INDEX" && !d.name.startsWith("index-")) err(d, `index file name must be INDEX or index-<theme>`);
    if (type === "research" && !d.name.endsWith("-research")) err(d, `research file name must end in -research`);

    if (type === "proposal") {
      const status = String(d.props.status);
      const scope = String(d.props.scope);
      if (d.props.status !== undefined && !STATUS.includes(status)) err(d, `status "${status}" is not one of ${STATUS.join(", ")}`);
      if (d.props.scope !== undefined && !SCOPE.includes(scope)) err(d, `scope "${scope}" is not one of ${SCOPE.join(", ")}`);
      const completed = folder === "ideas/proposals/completed";
      const closed = status === "done" || status === "dropped";
      if (closed && !completed) err(d, `status is ${status}, so it belongs in ideas/proposals/completed/`);
      if (!closed && completed) err(d, `status is ${status}, so it does not belong in completed/`);
      const research = propLinks({ r: d.props.research }).map(resolve)[0];
      if (research && research.props.type !== "research") err(d, `research property points at a ${research.props.type ?? "non-research"} file`);
      if (research && dirname(research.path) !== dirname(d.path)) err(d, `research file ${research.path} is not in the same folder`);
      const tended = asDate(d.props.tended);
      if (status === "active" && tended && daysBetween(tended, today) > STALE_ACTIVE_DAYS) {
        warn(d, `active but not tended for ${daysBetween(tended, today)} days`);
      }
    }
    if (type === "research") {
      const proposal = propLinks({ p: d.props.proposal }).map(resolve)[0];
      if (proposal && proposal.props.type !== "proposal") err(d, `proposal property points at a non-proposal file`);
    }

    for (const t of [...linkTargets(d.body), ...propLinks(d.props)]) {
      if (!targets.has(t) && !targets.has(basename(t))) err(d, `broken link [[${t}]]`);
    }

    const heading = LINK_SECTION[type];
    if (heading) {
      const lines = section(d.body, heading);
      if (!lines) err(d, `missing "## ${heading}" section`);
      const items = (lines ?? []).filter((l) => /^\s*[-*] /.test(l));
      const pattern = new RegExp(`^- (${RELATIONS.join("|")}) \\[\\[[^\\]]+\\]\\] because \\S`);
      for (const item of items) {
        if (!pattern.test(item.trim())) err(d, `link line needs "<relation> [[link]] because <reason>": ${item.trim()}`);
      }
      if (type === "note" && items.length === 0 && !incoming.get(d.name)) warn(d, "orphan: no links in or out");
      if (type === "note" && items.length > 5) warn(d, `${items.length} links; the limit for a new note is 5`);
    }

    if (type === "note" && d.props.maturity === "seedling") {
      const updated = asDate(d.props.updated);
      if (updated && daysBetween(updated, today) > STALE_SEEDLING_DAYS) {
        warn(d, `seedling not updated for ${daysBetween(updated, today)} days`);
      }
    }

    const placeholder = stripCode(`${JSON.stringify(d.props)}\n${d.body}`).match(/<(YYYY[^>]*|relation|[A-Z][a-z]+ [^>\n]{3,80})>/);
    if (placeholder) warn(d, `template placeholder left in: ${placeholder[0]}`);
  }

  for (const line of [...errors.sort(), ...warnings.sort()]) console.log(line);
  console.log(`${errors.length} errors, ${warnings.length} warnings in ${ideas}`);
  process.exit(errors.length ? 1 : 0);
}

const [command, ...rest] = process.argv.slice(2);
switch (command) {
  case "vault":
    cmdVault(rest);
    break;
  case "ids":
    cmdIds(rest);
    break;
  case "lint":
    cmdLint(rest);
    break;
  default:
    fail("usage: bun zk.ts vault [--init] [--cwd DIR] | ids <n> [--cwd DIR] | lint [--cwd DIR] [--today YYYY-MM-DD]");
}
