---
description: Commit and open a pull request
metadata:
  skills:
    - git-commit
    - pr-house-style
    - unslop
---

If not already done:

- Create a branch for the specified changes (most likely what is already staged)
- Commit, remember gitmoji
- Push to origin
- Open a pull request

Before writing anything, read and follow these skills:

- skill://git-commit
- skill://pr-house-style
- skill://unslop

Pick the PR body format in the order skill://pr-house-style sets: the release format for `release/*` into `main`, then the repository's PR template when it has one, then the default body (Core Intent and High-Level Changes). Never a template and the default body together. Run unslop over the body as the last pass.

Keep PR Description **_FOCUSED_** and **_CONCISE_**

A PR description is written for a colleague who arrives cold: someone who has not read the
plan, the review thread or the code, and will not. It describes the change as it is now, not
how it came to be. Every term it uses is either common knowledge in the team or introduced
on the spot, and every claim can be acted on without opening another document.
