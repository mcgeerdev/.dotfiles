---
name: coderabbit-review
description: Run the CodeRabbit CLI on a pull request's branch and fix what it finds. Use when the user says "run coderabbit review on <PR>", "have coderabbit review this locally", "run coderabbit again" or "address any major findings". To reply to CodeRabbit's comments on GitHub, use pr-review-comments.
---

# CodeRabbit review

The `coderabbit` CLI (0.9.1) is logged in to the `didx-xyz` organisation on the Essentials plan. It allows 3 reviews in a rolling hour, shared by every session, and a review takes 2 to 15 minutes. The flags below are current; you don't need `--help` or `--version`.

## Before the run

1. Work in a checkout whose `HEAD` is the PR head. Get it with `gh pr view <n> --json baseRefName,headRefName,headRefOid`. Use the branch's worktree from `git worktree list`, or add one. Don't switch the branch of a checkout the user is working in. Only committed changes are reviewed.
2. Diff against the PR's own base, not `master`:

   ```sh
   git fetch origin <baseRefName>
   base=$(git merge-base HEAD origin/<baseRefName>)
   ```

   If you review a stacked PR against `master`, the review covers every PR beneath it as well.
3. Run `coderabbit usage --agent`. If `includedReviews.remaining` is 0, tell the user the hourly allowance is used up and stop. Don't retry in a loop.

## Run

```sh
out=$(mktemp -d)/coderabbit.ndjson
coderabbit review --agent --committed --base-commit "$base" >"$out" 2>&1
```

Give the bash call `timeout: 1200`. If you stop it early, the review is lost. Don't pipe it through `tail` or `head`: the output is one JSON object per line, and a cut drops findings. Read `$out` when the job finishes. Run one review per head commit, and use `$out` to answer follow-up questions.

## Output

Each line has a `type`:

- `status`: progress. If it says the repository "is not connected to a CodeRabbit organization you can access", the review runs on the free allowance. Tell the user.
- `finding`: `severity` (`critical`, `major`, `minor`, `trivial`), `fileName`, `startLine`, `title`, `comment`.
- `unverified_finding`: CodeRabbit could not confirm this one. Check it before you act on it.
- `complete`: the `findings` count and `reviewedFiles`. Compare `reviewedFiles` with `gh pr diff <n> --name-only`. A file that isn't in the PR means the base is wrong.
- `error`: `errorType` and `recoverable`. For `connection` with `recoverable: true` (WebSocket closed), check `coderabbit usage --agent` and run once more. For `rate_limit`, stop and tell the user. Report any other error as it is.

## Addressing findings

"Major findings" means `critical` and `major`.

1. Check each one against the code at the head commit. Fix the real ones. For any you judge wrong, give the reason in one sentence.
2. Run the narrowest test, type check or lint that covers your change. Commit per skill://git-commit and push to the PR branch.
3. If the PR body has a CodeRabbit checklist line, tick it with `gh pr edit <n> --body-file <file>`. Do this only after a review completes.
4. List `minor` and `trivial` findings by title without fixing them, unless the user asked for everything.
5. After the fixes, run another review only if the user asks. Each run uses one of the 3 hourly reviews.

Reply with the PR link, the number of findings per severity, the commit SHA that fixes each one, and the reason for each finding you disputed.
