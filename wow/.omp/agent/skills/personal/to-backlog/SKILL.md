---
name: to-backlog
description: Turn the work a conversation left open into backlog items, things a project needs done at some point, each recording the conversation and project it came from. Use on /to-backlog, "add this to the backlog", "capture what's left from this conversation".
---

# To backlog

A backlog item is something a project needs done at some point. It is not
a mourningstar task: tasks are agent runs that wait for your verdict.

Each item is one markdown file in mourningstar's backlog
(`~/mourningstar/state/backlog/`, or `$MS_BACKLOG_DIR`). The script records
where it came from: the harness, the conversation transcript, the project
directory, its repo and branch. mourningstar's Backlog page lists the open
items with three actions in order: Research, Spec, Implement. An action
stays locked until the one before it is approved, so the stage you give an
item decides where it starts.

## Process

1. Collect what this conversation left to do: work agreed but not done,
   follow-ups you named, decisions waiting on a person. Skip what is
   already done in this session.
2. Show the list as one line per item and ask which to keep. Write nothing
   before the answer.
3. For each kept item, judge its stage (see Stage), write a one-line
   summary, and run the script from the directory this session runs in,
   which is how it finds the conversation. Name the project the item
   belongs to with `--dir`, and pass the body on stdin:

   ```sh
   bun ~/.omp/agent/skills/to-backlog/scripts/to-backlog.ts add --title "<title>" --stage <research|spec|implement> --summary "<one line a busy reader can act on>" --dir <project dir> --body-file - <<'EOF'
   ### Intent

   <one sentence: the change and the state it leaves behind>

   ### Done when

   - <observable check, at most 4>

   ### Context

   <one or two sentences: why it came up, with the file or command it concerns>
   EOF
   ```

4. Report the paths the script printed. `exists` means the same title from
   this conversation was already on the backlog. A warning that no
   transcript was found means the script ran outside the session's
   directory: rerun it from there.

## Stage

Pick the first action the item still needs. When in doubt, pick the
earlier stage: a locked action costs one approval, a wrong start costs an
agent run.

| Stage | Pick it when |
|---|---|
| `research` | The cause, the files involved or whether it is worth doing is still unknown. |
| `spec` | The problem and the files are known, but the approach, scope or done-when needs deciding. |
| `implement` | The conversation already settled what to change, where, and how to check it: the body's Intent and Done when are enough to act on. |

Say which stage you picked and why in the list you show in step 2, so the
user can move an item before it is written.

## Item body

- Title: imperative, under 70 characters, names the outcome.
- Write for someone who did not read the conversation. The `conversation`
  field points at the transcript for whoever needs more.
- One item fits one working session. Split anything bigger.

## Rules

- Never invent scope the conversation does not contain.
- Never put a secret, token or password in an item.
- New items start as `status: todo`. Set `doing` or `done`, or move
  `stage`, by editing the file's frontmatter.
- `bun ~/.omp/agent/skills/to-backlog/scripts/to-backlog.ts list` shows the
  open items, to check for one that already covers the work.
