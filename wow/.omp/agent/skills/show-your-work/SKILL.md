---
name: show-your-work
description: Keep the reviewable record of long-running or unattended work, as a decision trail (one row per decision with what, why, evidence and result) and a detailed report. Use for multi-phase runs, autonomous work, or anything a human reviews after stepping away.
---

# Show your work

Keep two artefacts, side by side in the run's report directory:

- `decisions.tsv` (or `decisions-<date>.tsv`): the trail, one row per decision. Columns: timestamp, decision, reason, evidence, result.
- `<report-name>-detailed.md`: the full write-up, for someone auditing the run.

The short summary for the reader, `<report-name>.md`, is not this skill's job. Write it with `skill://report-back` once the detailed report exists.

## Process

1. Create the trail at the start of the run, with the header row.
2. Append a row whenever you choose between options, discard an approach, or accept a risk.
3. Put a command, a path with a line number, or a URL in the evidence column. Never prose.
4. Record rejected options in one line each, so the reader sees the fork.
5. At the end, write `<report-name>-detailed.md`: each change with before and after values, the evidence behind it, what was verified and what wasn't, the rollback path, and dated re-checks.
6. Leave both files local by default. Commit them when the reviewer needs the trail to trust the result.

## Rules

- No row without evidence.
- A reversed decision gets a new row. Never edit an old one.
- The record is for the reviewer, not for you. Write it so a stranger can audit the run.
- Evidence that contradicts a claim blocks the claim. Revert or mark it unverified. Never downgrade it to a caveat.

Adapted from pstack (MIT).
