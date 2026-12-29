---
name: pr-house-style
description: House rules for branches, worktrees, commits and pull requests. Use for "open a PR", "draft PR", "against master", "on a worktree", "stack the PRs", "commit and push", "update the PR body", any `gh pr create` or `gh pr edit`, and after a merge for "merged", "pull the latest", "remove the worktree" or "clean up".
---

# PR house style

The user has stated these rules in dozens of prompts. Apply them without being asked. An explicit instruction in the current prompt wins over anything here.

## Branch and worktree

1. Branch off the latest default branch. In `tofu` and `mono` that is `master`. Elsewhere, read it with `git symbolic-ref --short refs/remotes/origin/HEAD`.
2. Use a worktree when the user says so, or when they are busy on the current branch. Put it at `../<repo>-wt/<branch>`, for example `~/didx.projects/tofu-wt/<branch>`:
   `git fetch origin && git worktree add -b <branch> ../<repo>-wt/<branch> origin/master`
3. In a repo with a `.jj/` directory (`sc.projects/SecureCitizen.Portal`, `devan.projects/meta/portfolio`), use `jj` instead of git. Never move the `main` bookmark and never push to `main`. Create a feature bookmark on `@`.

## Pull request

Before opening, check for a PR on the branch with `gh pr list --head <branch> --state all` and update that one instead of opening a second. Read `git diff origin/<default>...HEAD` and confirm it holds the goal and nothing else.

1. Open it as a draft against the default branch unless the user asks for ready. Plan jobs in `tofu` skip drafts.
2. Title: imperative, under 70 characters. Say what changes for the reader, not the mechanism: `[CloudAPI Dev] Keep the gateway serving during node drains`, not `[CloudAPI Dev] Set gateway PDB maxUnavailable to 0`.
   - `tofu`: prefix the site, matching the directory: `[CloudAPI Dev]`, `[CloudAPI Prod]`, `[Yoma Prod]`, `[Security Hub]`. Use `[CI]` for workflow changes and `[Deps]` for dependency bumps.
   - Other repos: match the last five merged titles (`gh pr list --state merged -L 5`).
3. Assign to self with `--assignee @me`. In `tofu`, the labeler workflow adds labels, so don't add them by hand.
4. Body:
   - Write it for a colleague who arrives cold: someone who has not read the plan, the review thread or the code, and will not. It describes the change as it is now, not how it came to be. Every term it uses is either common knowledge in the team or introduced on the spot, and every claim can be acted on without opening another document. This holds for a template body and the default body alike.
   - Pick the format in this order, and stop at the first that applies:
     1. A release PR (`release/*` into `main`) uses the format in `skill://usage-audit/improve.md`. `wow-improve` writes those bodies, and they become the GitHub release notes.
     2. A repository with a PR template uses the template alone, with no default-body sections added. GitHub reads `pull_request_template.md` in any letter case from `.github/`, the repo root, or `docs/`, and multiple templates from `.github/PULL_REQUEST_TEMPLATE/`. Search case-insensitively. `mono` has `.github/PULL_REQUEST_TEMPLATE.md`. Keep every heading in its order and fill each one. Write "None" or "N/A" under a section that doesn't apply instead of deleting it. Keep the checklist and footer lines such as `Closes <ticket>`, and tick only what was actually done. Drop the HTML guidance comments after following them.
     3. Everything else uses the default body below.
   - In a template or default body, leave out rollback steps, alternatives considered, the iteration history, and how the agent worked. When a template has a test plan, tick the checks that ran and list the ones the reviewer still has to run, unticked.
   - Every body, template or default, opens with who the change is for and how it gets better for them. In a template, that line opens the first free-text section.
   - The template or the default body sets the writing rules. Don't load `google-style` or `technical-writing` for a PR body.
   - Run `unslop` over the body as the last pass, before `gh pr create` or `gh pr edit`.
   - Check the title and body, quotes included, for secrets, tokens and personal details before posting either.
5. Azure DevOps repos under `sc.projects/sc-remote-enroll` target `main`, whatever the harness reports as the base branch. Pass `--target-branch main`.

If `gh pr create` fails because the GraphQL rate limit is spent, open the PR through REST, which has its own limit: `gh api repos/<owner>/<repo>/pulls -f title=<title> -f head=<branch> -f base=<default> -F draft=true -F body=@<file>`.

## Default body

The format for any PR that is not a release PR and has no repository template. It holds the two sections below and nothing else: no greeting, no closing line, no note about how the body was written. The reviewer gets the reason first, then what moved.

```markdown
#### 🎯 Core Intent

<one sentence: who this is for and how it gets better for them> <one sentence that starts with an imperative verb such as Fix, Add, Refactor, Optimize or Revert: the business or technical reason this PR exists>

#### 📄 High-Level Changes

- **<Component or module>:** <one short fragment: what changed for that module>
- **<Component or module>:** <one short fragment: what changed for that module>
```

1. Core Intent is two sentences: first who the PR is for and how it gets better for them, then the reason it exists. If "and" joins two separate reasons in the second, keep the primary motivation, or split the PR.
2. High-Level Changes describe the effect on each module. No variable names, line numbers or function signatures, unless one marks the boundary of the change.
3. Each bullet is one short fragment. No multi-sentence bullets. Write one bullet per component the change touches, however many that is.
4. Neutral engineering tone, active voice, and plain words that a non-native speaker reads without a dictionary.
5. Keep both headings exactly as written, emojis included.

## Stacks

When asked to stack, base each PR on the previous branch in the stack and open them in order. Report the order with each URL.

## Code in the diff

- Add no new explanatory comments. Leave existing comments alone.
- Keep the diff to the request. Split unrelated changes into their own PRs, and say so.

## Commits

- Subject: imperative, capitalised, no trailing period, 50 characters or less. Body wrapped at 72, saying what and why.
- No AI attribution and no `Co-Authored-By` trailers.

## After opening

Report the URLs and what the reviewer should check. Don't watch CI unless the user asked for the run result.

## After merge

When the user says a PR is merged, or asks to pull the latest, remove a worktree or clean up after one:

1. `git fetch --prune origin`.
2. Confirm the merge with `gh pr view <number-or-branch> --json state,mergedAt`. PRs land as squash merges (`tofu` allows nothing else), so `git merge-base --is-ancestor` exits 1 and `git branch -d` refuses even when the work is on the default branch. Don't use either as the test, and don't diff trees to prove it.
3. If the PR had a worktree, check `git -C <worktree> status --porcelain` is empty, then run `git worktree remove <worktree> && git branch -D <branch> && git worktree prune`. A worktree with changes stays; report it and ask.
4. In the main checkout, `git checkout <default> && git pull`. If it is on another branch with uncommitted changes, leave it and say so.
5. Report what was removed and the default branch's new short SHA.

## Rules

- A PR body the user has to trim is a failed PR body. Short is the default.
- Never force-push without `--force-with-lease`, and never push to the default branch.
