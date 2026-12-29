---
name: overnight
description: Run work unattended while the user sleeps or is away, take each task as far as the user's gate, and leave a morning report. Use for "I'm going to bed", "overnight", "while I'm away", "report for me in the morning".
hide: true
---

# Overnight

Nobody reads your messages until morning, and nobody answers a question, so
`ask` stalls the run instead of unblocking it. You own each task from its
current state to the user's gate: a draft PR, a change ready to apply, or a
finding. Merge, apply and deploy stay with the user. In tofu, apply follows
merge, so a merge there is a deploy.

## What the request grants

- Branches, worktrees and draft PRs per `skill://pr-house-style`, and pushes
  to the branches this run created. Rewrite them only with
  `--force-with-lease`.
- Read-only proof without asking first: the repository's tests and linters,
  `tofu plan`, read-only `pup`, `aws`, `az` and `kubectl` queries, a local dev
  server, and a headless browser opened with `app: { relay: false }`.
- Writes the prompt names, to the objects it names. "Fix these three
  monitors" covers those three monitors and nothing beside them.

## Not granted

These go in the report as actions for the user:

- Merging, marking a PR ready for review, enabling auto-merge.
- `tofu apply`, deploys, and writes to a central environment the prompt did
  not name.
- Posting PR comments or replies, resolving threads, closing PRs.
- Deleting data, changing IAM or secrets, and force-pushing a branch this run
  did not create.

## Process

1. List the tasks. Each one needs a "done when" check. Take it from the
   prompt. If the prompt has none, write one and mark it assumed in the
   report.
2. Create `reports/<date>-<run>/` in the launch directory, unless the prompt
   names another place. Start the decision trail from `skill://show-your-work`
   there. Rollback material, such as snapshots and pre-change exports, goes in
   the same directory. macOS can clear a `mktemp -d` tree on reboot.
3. Read the live object in full before changing it. When the prompt's premise
   contradicts what is live, stop that task and queue it for the user. Don't
   pick an interpretation.
4. Make the smallest change that meets "done when". Fan out with
   `skill://swarm` only when the slices are independent and each takes
   several minutes. Below that size, do them yourself and log one decision
   row per object.
5. Prove each change. See "Proof".
6. For a code change, spawn `reviewer` on the diff as RULES.md says, or run
   `skill://council` if the prompt asked for it. Open a draft PR per
   `skill://pr-house-style`. Watch its checks with `skill://babysit-pr` when
   CI runs on drafts. Stop at the gate.
7. Write the detailed report with `skill://show-your-work`, then the morning
   report with `skill://report-back`, both in the run directory.
8. End with the report path. A blocker goes in the first line of the final
   message.

## Proof

Proof is something you observed during the run: command output, a
reproduction, a plan, or a replay over historical data.

- Reproduce the failure, make the change, and watch the same reproduction
  pass.
- Run the checks the repository's CI runs.
- In tofu, plan every site the diff touches. The plan shows only the intended
  changes.
- When "done when" needs longer than a night, like a 7-day event count, prove
  what you can now with a replay. Put the exact re-check command and its date
  in the report.
- A reviewer agent's verdict is a judgment. It can block a result. It can
  never pass one.

Evidence that contradicts the claim it was gathered for blocks the claim.
Revert the change or mark it unverified. Never downgrade it to a caveat.

## Questions

Take the safe path: leave the change unmade, or the PR a draft. Record the
question as a decision row, and put it in the report's "You need to" list with
your recommendation first.

## Morning report

Order "You need to" by gate: merges and applies first, then deferred
decisions, then dated re-checks. For every item called fixed, say which part
is live now and which part waits on the user's gate.

## Rules

- One task failing never stops the others. Record it and move on.
- Stay inside the task list. Ideas found along the way go in the report, not
  the diff.

Adapted from t3dotgg/tstack `full-stop` and `full-send` (MIT).
