/**
 * Blocks Linear comments and description edits written at the level of the
 * investigation instead of the initiative (see the `ticket-updates` skill).
 *
 * omp calls Linear as `write xd://mcp__linear_linear_save_comment` with a JSON
 * `content`, and may also emit the nested MCP call. Claude Code calls
 * `mcp__plugin_linear_linear__save_comment` with the arguments as input. Both
 * shapes resolve to the same check; `~/.claude/hooks/ticket-updates-guard.ts`
 * reuses `blockReason` for Claude Code.
 */
import type { ExtensionAPI } from "@oh-my-pi/pi-coding-agent";

export const COMMENT_WORD_LIMIT = 60;
export const DECISION_WORD_LIMIT = 80;
export const DESCRIPTION_WORD_LIMIT = 150;

const DECISION = /^\s*Decision needed\b/i;
// Comments on these parents are not ticket activity; leave them alone.
const NON_ISSUE_PARENTS = ["projectId", "initiativeId", "documentId", "milestoneId", "statusUpdateId"];

export interface LinearText {
  kind: "comment" | "description";
  text: string;
}

const LINEAR_SAVE = /linear.*save_(comment|issue)$/i;
const URL = /\bhttps?:\/\/\S+/g;
const CODE_EXT = "cs|csproj|ts|tsx|jsx|py|go|rs|java|kt|json|ya?ml|tf|hcl|sh|sql|gotmpl|toml|xml|md|razor|cshtml";
const FILE_LINE = new RegExp(`\\b[\\w./-]+\\.(?:${CODE_EXT})\`?:\\d+`);
const FILE_NAME = new RegExp(`\\b[\\w./-]+\\.(?:${CODE_EXT})\\b`);

/** The text a Linear write would publish, or undefined for any other call.
 *  Issue creation is left to `to-tickets`, so only edits (`id` set) count. */
export function linearText(toolName: string, input: Record<string, unknown>): LinearText | undefined {
  let name = toolName;
  let args = input;
  if (toolName === "write" && typeof input.path === "string" && input.path.startsWith("xd://")) {
    name = input.path.slice("xd://".length);
    try {
      args = JSON.parse(String(input.content ?? ""));
    } catch {
      return undefined;
    }
  }
  const match = LINEAR_SAVE.exec(name);
  if (!match || typeof args !== "object" || args === null) return undefined;

  if (match[1] === "comment") {
    if (NON_ISSUE_PARENTS.some(key => args[key])) return undefined;
    return typeof args.body === "string" ? { kind: "comment", text: args.body } : undefined;
  }
  if (!args.id) return undefined;
  const parts: string[] = [];
  if (typeof args.description === "string") parts.push(args.description);
  if (Array.isArray(args.patch)) {
    for (const op of args.patch) {
      for (const field of ["new_string", "text"]) {
        if (typeof op?.[field] === "string") parts.push(op[field]);
      }
    }
  }
  return parts.length > 0 ? { kind: "description", text: parts.join("\n") } : undefined;
}

/** Rules the text breaks. Descriptions may list files (to-tickets' Files
 *  section), so bare file names only count against comments. */
export function violations({ kind, text }: LinearText): string[] {
  const hits: string[] = [];
  const limit =
    kind === "description" ? DESCRIPTION_WORD_LIMIT : DECISION.test(text) ? DECISION_WORD_LIMIT : COMMENT_WORD_LIMIT;
  const words = text.split(/\s+/).filter(Boolean).length;
  if (words > limit) hits.push(`${words} words (limit ${limit})`);
  if (text.includes("```")) hits.push("a code block");
  const prose = text.replace(URL, "");
  if (FILE_LINE.test(prose)) hits.push("a file:line reference");
  else if (kind === "comment" && FILE_NAME.test(prose)) hits.push("a file name");
  if (/\[INFERENCE\]/i.test(text)) hits.push("an [INFERENCE] marker");
  return hits;
}

export function blockReason(toolName: string, input: Record<string, unknown>): string | undefined {
  const target = linearText(toolName, input);
  if (!target) return undefined;
  const hits = violations(target);
  if (hits.length === 0) return undefined;
  return (
    `Linear ${target.kind} blocked: ${hits.join(", ")}. ` +
    "Rewrite it at the level of the initiative, following the ticket-updates skill: " +
    "what changed for the reader, what is still open, or the decision needed. " +
    "Evidence, file references and reviewer notes go in the PR."
  );
}

export default function ticketUpdatesGuard(pi: ExtensionAPI) {
  pi.on("tool_call", event => {
    const reason = blockReason(event.toolName, event.input as Record<string, unknown>);
    if (reason) return { block: true, reason };
  });
}
