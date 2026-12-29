---
name: modernize
description: Bring an old or conflicting PR up to date and decide whether it should still exist. Use for "rebase pr://N", "PR N has merge conflicts", "N merged, rebase the next one in the stack", "modernize".
hide: true
---

# Modernize

Modernize the idea, not just the branch. A clean rebase doesn't prove the PR
still belongs in the product.

## Guardrails

- Start with `git fetch --prune origin`.
- Treat existing worktree changes as the user's. When the current checkout is
  dirty or in use, work in a worktree at `../<repo>-wt/<branch>`, as
  `skill://pr-house-style` sets out.
- The request covers rebasing and pushing the PR's own branch. It doesn't
  cover merging, closing, widening scope, or changing the base outside the
  stack case below.
- Push with `--force-with-lease=<branch>:<sha you saw before the rebase>`.
  If the lease fails, fetch and reassess.
- Post no PR comment unless the user asks.

## Establish the intent

Record the URL, state, base, head branch and SHA, author, checks and review
state. Read the title, body, linked issue, commits, review threads and the
full diff. State the smallest goal the PR was after, in one sentence.

Record the merge base, so the PR's own change and the later base changes stay
separate.

## Check what changed around it

Read the commits on the base since the merge base. Search merged and open PRs
that touch the same paths (`github` tool, `op: search_prs`). Then ask:

- Was the same problem solved another way?
- Did APIs, types, schemas, modules or provider versions change?
- In tofu, did a `moved` block, a state split or a module bump land on the
  same resources?
- Was the code it changes deleted, moved or simplified on purpose?
- Would landing it bring back old behaviour, or add a second way to do the
  same thing?

Git reporting no conflicts doesn't make a PR current.

## Choose a disposition before pushing

- MODERNIZE: the goal still matters and the shape is right. Rebase, resolve,
  check and push.
- REWORK: the goal still matters but the shape is wrong. Describe the
  smallest credible rewrite and stop before pushing, unless the user asked
  for the rework.
- CLOSE: superseded, obsolete, or not worth its cost. Cite the evidence and
  stop. Never close it yourself.

Age is not evidence, and sunk effort is not a reason to keep a PR.

## Rebase

1. Work from the recorded head, in a worktree or a new local branch.
2. Rebase onto the fresh base with `git rebase origin/<base>`.
   - Stacks: tofu and mono squash-merge, so once the parent PR lands, its
     commits sit in the child under SHAs the base doesn't have. Find the
     parent's last commit in `git log --oneline origin/<default>..<child>`
     and run `git rebase --onto origin/<default> <that sha> <child>`. Then
     retarget the child with `gh pr edit <n> --base <default>` if GitHub
     hasn't already. Retargeting is part of this request.
   - jj repositories (a `.jj/` directory): `jj git fetch`, then
     `jj rebase -b <bookmark> -d <default>@origin`, then
     `jj git push -b <bookmark>`. Never move the `main` bookmark.
3. Resolve conflicts with `skill://resolving-merge-conflicts`. A conflict
   that exposes a product or architecture disagreement sends you back to the
   disposition.
4. Compare the series with
   `git range-diff <merge-base>..<old-head> origin/<base>..HEAD`. Confirm no
   intended behaviour dropped out and nothing already on the base came back.
5. Run focused checks for the touched area. In tofu, plan every site the diff
   touches and compare it with the plan from before the rebase. A resource
   change outside the PR's intent means the rebase pulled something in.
6. Push with the lease.

## Report

Lead with MODERNIZE, REWORK or CLOSE and the reason. Then give the base
changes that matter, the conceptual conflicts (or "none found"), the rebase
and push result, the checks and their results, what the user still has to
decide, and the PR link. Keep observed facts apart from judgment, and name
what you couldn't verify.

Adapted from t3dotgg/tstack (MIT).
