---
name: report-back
description: Write the short report a superior reads in one minute after unattended or delegated work, with one BLUF block per task (what, why, status, links) and the actions they must take. Use for "report back", "morning report", "summary for standup", or at the end of an overnight or multi-phase run.
hide: true
---

# Report back

Write `<report-name>.md`: the report a soldier gives his superior after an
operation. The reader has one minute and fifteen people waiting. Every line
you add costs them time.

The full record (evidence, method, rollback) is a separate file,
`<report-name>-detailed.md`, written by `skill://show-your-work`. This report
links to it and never repeats it.

## Format

Keep the structure below, emojis included. The whole report fits on one or
two screens.

```markdown
# <Operation> report, <date>

### 🎯 <Task, in plain words>

- What: <one sentence: what changed, said aloud at standup>
- Why: <one sentence: the trigger, given if someone asks>
- Status: <Live | Waiting on you: ... | Not done: ... | Unverified: ...>
- Links: <direct link to every object this task changed>

<one block per task>

### ✅ You need to

1. <one action or decision per line, most urgent first, with the link it needs>

Details: [<report-name>-detailed.md](<report-name>-detailed.md)
```

## Process

1. Write the detailed report first, or confirm it exists.
2. List the tasks the run was given. Every one gets a block, including tasks
   not done or not live. Order them by what the reader cares about most.
3. Write each "What" as a sentence spoken at standup to people outside your
   team. No IDs, query syntax or tool names. Read it aloud. If someone would
   ask "what does that mean?", rewrite it.
4. Fill Status from the outcome, not the plan.
5. List under "You need to" only what needs the reader's own eyes or
   authority: merges, approvals, decisions you deferred, checks only they
   can make, dated re-checks. If nothing does, write "Nothing."
6. Link every changed object by its direct URL, inside its task's block.
   Link the reader's way in, not the API path.
7. Run `skill://unslop` over the file.

## Rules

- No rollback plan, method, replay detail, rejected options or retrospective.
  Those belong in the detailed report.
- A number appears only if it changes what the reader believes. One per
  claim.
- Name the unit of every number, and only compare numbers in the same
  unit: events with events, firings with firings, measured with measured.
  A projection is labelled as one.
- Every item under "You need to" starts with a verb and can be done without
  opening the detailed report. Link the section if it can't.
- Never call something fixed if your own evidence contradicts it. Put it
  under Status as unverified.
