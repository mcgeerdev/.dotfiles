---
name: babysit-pr
description: Watch a pull request through CI and review bots, fix the real findings, and stop when it is ready for the user to merge. Use for "babysit", "watch the PR", "watch the run", "watch the plans", "get it green".
hide: true
---

# Babysit PR

Only when the user asked. Otherwise RULES.md holds: report the PR URL and
stop.

## Waiting

- Watch checks with the `github` tool: `op: run_watch` with `branch` set to
  the PR's head branch. It returns on the first failed job, or when every run
  on the head has finished. `gh run watch`, `gh pr checks --watch` and `sleep`
  loops are blocked. Don't write your own poller.
- When it returns, read the reviews and threads once: `pr://<n>`, and the
  GraphQL `reviewThreads` query from `skill://pr-review-comments`.
- Start a new watch after every push.
- When nothing needs action, say nothing. No "still waiting" messages.

## Drafts

`skill://pr-house-style` opens PRs as drafts, and tofu's plan jobs skip
drafts. If the checks the user wants don't run on a draft, say so. Mark the PR
ready only when the user asks for it.

## Repositories

- tofu: `tofu-plan` posts a plan per site as a `github-actions` comment. Read
  the plan for every site the diff touches. A resource change outside the
  PR's intent is a finding, even on a green job.
- mono: CodeRabbit reviews each push. It is advisory. Never wait for it or
  hold the PR for it, but check every finding it posts on the current head.
- Azure DevOps repos under `sc.projects/sc-remote-enroll`: out of scope. `gh`
  can't see them.

## Findings

- Act only on checks and comments newer than the latest push.
- Check every bot finding against the code before changing anything. Fix CI
  failures and real bugs in the intended case.
- Tell repository failures from infrastructure flakes. Rerun a flake once
  with `gh run rerun <id> --failed`, and report that you did.
- Human review comments are the user's call. List each one with your
  recommendation, and change only those the user accepts.
- To dismiss a finding, draft the reply with `skill://pr-review-comments` and
  post it only after the user approves it. In an unattended run, leave the
  drafts in the report.
- Keep the PR at the size the goal needs. Review loops grow a PR one
  cheap-looking fix at a time. Decline extra tests, guards for rare cases,
  compatibility shims and small performance work with a one-line reason, and
  list them as follow-ups. Prefer the fix that deletes or narrows code.
- Prove each fix before you push it. After a rebase, push with
  `--force-with-lease` against the head you saw before it.

## Base branch

- When the PR conflicts (`DIRTY`), rebase it with `skill://modernize`.
- When it is only `BEHIND`, report it. Rebase only if branch protection needs
  an up-to-date branch, or the user asked.
- If another PR makes this one obsolete, stop and tell the user. Never close
  it.

## Stop

Stop when the required checks are green on the latest head, every finding is
fixed or has a drafted dismissal, and GitHub reports the PR as mergeable.
Report the URL, head SHA, checks, fixed and declined findings, and the drafted
replies that wait for approval.

Never merge, approve, or enable auto-merge. The user merges.

## Rate limits

`gh pr view` and `gh pr checks` use GraphQL. When that limit runs out, read
through REST, which has its own limit:
`gh api repos/<owner>/<repo>/pulls/<n>` for the PR and
`gh api repos/<owner>/<repo>/commits/<sha>/check-runs` for the checks.

Adapted from t3dotgg/tstack (MIT).
