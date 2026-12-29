---
name: ticket-updates
description: Keep comments and description edits on Linear tickets at the level of the initiative, not the investigation. Use before any Linear `save_comment`, before editing an existing ticket's description, and for "update the ticket", "post on the ticket", "ask on the ticket", "add the decision to the issue".
---

# Ticket updates

Tickets track a high-level initiative, such as moving Citizen dev from Azure to AWS. People read a ticket's activity to see where the work stands and what it waits on, not to review code. In October 2026 agents posted comments of five and six paragraphs on SRE-687 and SRE-689, full of file paths, line numbers, SDK behaviour and kubectl output, where two or three sentences would have done.

Comments go out under the user's name, with no AI attribution.

## When to post

Post when the ticket changes for its reader: work is up for review, work landed, the ticket is blocked, or someone has to decide. Skip progress that changes nothing for them, and skip anything an earlier comment already says.

| Update | Shape |
|---|---|
| Up for review | The PR link and one sentence on what it changes. One more sentence for anything still open. |
| Landed | One sentence on what now works, one on what is still open. |
| Blocked | What it waits on. |
| Decision needed | The question in one sentence, at most 3 options on one line each, your recommendation, and what stays broken until someone picks. |

A description edit follows `to-tickets`: the intent sentence, plus Done when if the ticket needs one. Replace the old text instead of appending a log.

## Level of detail

Write for a teammate who follows the initiative and won't open the code. Assume they can reach every system, secret and repo the ticket involves.

- Name services, environments and hosts. Leave out file paths, line numbers, class names, SDK behaviour, command output, Helm revisions and the steps you took.
- Don't say who has or needs access, and don't give timelines or estimates.
- Name a config key only when the reader has to supply or choose its value.
- State the conclusion, not the evidence. Evidence belongs in the PR, its review comments or the session transcript. Reviewer notes go in the PR. When the findings are the ticket's deliverable, such as a scan, a caller list or rollback steps, put them in a Linear document attached to the ticket and link it from the comment.
- No `[INFERENCE]` markers and no list of what you checked. An unknown that could break the work gets one line naming it, such as "Not yet confirmed which database holds customclient's tables." If it blocks the work, post Blocked or Decision needed instead.

## Rules

- At most 60 words, or the Decision needed shape.
- One comment per change. Fix a mistake by editing the comment only if nobody has acted on it yet. Otherwise post a one-line correction, so the ticket history stays true.
- Run `unslop` over the text before posting.
- Post through the Linear MCP tool, never the Linear API from a script. The guard below sees only MCP calls.
- The `ticket-updates-guard` extension (omp) and hook (Claude Code) block an issue comment over 60 words (80 for one that starts "Decision needed") or with a code block, a file name, a file:line reference or an `[INFERENCE]` marker. A description edit is blocked over 150 words or with any of those except file names. When it blocks, rewrite the update. Don't trim words until it passes.

## Example

A Decision needed comment:

> Decision needed: where should `customclient` send remote verification calls in cosmos-dev?
>
> 1. The public host, `https://remote-enroll-api.dev.didxtech.com`
> 2. The in-cluster service, `http://remote-enroll-api`
>
> I recommend 2 if the mesh enforces mTLS, otherwise 1. Until one is set, remote verification returns 500.

The comment it replaces on SRE-687 ran to six paragraphs and cited source files by line number.
