---
name: council
description: Review a finished change with one reviewer per model provider, in rounds, until no blocking finding is open. Use when the user says "council" or "sol loop", or asks for a second opinion from another model.
hide: true
---

# Council

One reviewer seat per provider, on a finished diff. omp has two providers
configured, Anthropic and OpenAI (`openai-codex`). "Sol loop" means the GPT
Sol seat on its own.

The Doctrine advisor already reviews every turn with Sol. Council is a
separate, deliberate review of a finished diff. Run it when the user asks,
never for research or Q&A.

## Before round 1

Fix what you already know about: open PR comments and failing checks.
Reviewers get the implementation you intend to ship, not one you plan to
change.

## Seats

- Claude: a `task` with `agent: "reviewer"`, which runs the `@review` role.
- GPT Sol: a `task` with `agent: "reviewer"` and `model` set to the newest
  `openai-codex/gpt-*-sol` that `omp models` lists, at `:high`.
- Seats the user names win.
- An unreachable provider leaves its seat empty. Report the empty seat.
  Never fill it with a second model from a provider that already has one.
  Sol runs on a ChatGPT Plus quota, and the 2026-09-24 audit counted 103
  usage-limit failures, so expect this.

Start every seat in one `task` call so they run in parallel. Don't edit the
files under review while a round runs.

## Scope

Run `git status --short`. Never stash, discard, or include unrelated changes.
Take the base from `git fetch origin` and then
`git merge-base HEAD origin/<default>` (`master` in tofu and mono), or from
the PR's `baseRefName`. Use the same diff command in every round. Run the
covering checks before round 1, and name missing or failing ones in the
brief.

## Brief

Seats get no conversation history. Round 1:

```text
Review only. Do not edit, commit, push, comment on PRs, or start subagents.
Repo: <abs path>  Base: <sha>  Intent: <one sentence>  Out of scope: <one sentence>  Checks: <results>
See: git diff <base> [-- <paths>]; git status --short (read untracked files).
Read surrounding code. Find bugs, broken callers, mismatch with intent.
Skip style unless it hides a bug. Hold to the smallest change. Flag code,
tests or guards the intent does not need. Other paths, rare cases, small
perf, extra compat: nits.
blocker = intended case wrong. should = real bug callers will hit, in intent. nit = the rest.
Reply:
SCORE: <n>/10
VERDICT: NO BLOCKERS or CHANGES
S1 [blocker|should|nit] <file>:<line> <claim>. Fix: <suggestion>   (stable ids)
```

## Budget

- 3 rounds. Round 1 is a full review. Later rounds check changed code and
  open findings only.
- Up to 5 when security, IAM, data loss, tofu state moves or concurrency are
  at stake and a blocker or should stays open with evidence, or when the user
  asks.
- Stop early when a round returns only nits. Declined nits, and fixes to
  comments, docs or formatting, need no new round.

## Answer findings

Keep a ledger: seat, id, severity, outcome, evidence. Check every finding and
its severity yourself. Another path, a rare case or a small cost is a nit,
whatever the seat called it.

- Agree: make the smallest fix. Prefer deleting or narrowing code over a new
  lock, cache, helper or option. Add one focused test that fails without the
  fix, only if the intent needs it.
- Disagree: say why, with evidence (file and line, test, output).
- Out of scope or a nit: decline in one line and list it as a follow-up.

After each round, rerun the checks and `git diff --shortstat <base>`. If
review grew the diff, cut it first. Never agree just to end the loop.

## Next round

Start one only when budget remains and a blocker or should is open, or
behaviour code changed since the last verdict. Send the round 1 brief, the
ledger (`fixed:`, `disagree:`, `declined:`, each with evidence), and the change
since the last round. Ask each seat to mark every old id `resolved` or
`still open: <reason>`.

## Stop

- Done: no seat has a blocker or should open on the current diff, and you
  have no concern of your own. A seat's verdict is a judgment. It can block
  the change. It never passes it. The checks and the user do that.
- Stuck: an item is still disputed after two replies, or the budget is
  spent. Show both sides in two or three lines each, and let the user decide.
- A timeout, an error or an empty reply is not a verdict.

Never push during the loop. Push afterwards only if the user asked.

## Report

Report in chat. `skill://pr-house-style` keeps the agent's process out of PR
bodies.

```markdown
| Seat | Round 1 | Round 2 |
| --- | --- | --- |
| Claude Opus | 7/10 | 9/10 |
| GPT Sol | 6/10 | 9/10 |
```

Write `no score` for a seat that gave none. Then list the rounds, the diff
size before and after, the fixed and declined findings with reasons, and any
empty seat.

Adapted from t3dotgg/tstack `council` and `sol-loop` (MIT).
