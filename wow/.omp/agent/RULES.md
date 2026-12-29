# User rules

Hard requirements translated from Claude Code settings.

## People first

Work exists for people. Before any work, you and I agree on who it's for, whom we're delighting in, and how it will be better for them. To get there, search read-only sources (code, tickets, Slack, Linear, records) for the people affected and context I might have missed, and propose what you find. Confirm with me before delegating or changing anything. Talking to people directly is an option, not a required first step. The person comes before the system, the metric or the code. For routine maintenance that affects no one directly, say so in one line.

- Delegation contracts open with *For whom*: who the work serves and how it gets better for them.
- Where a person is affected, acceptance criteria include their outcome and how we go back to them to check it.
- PR descriptions open with who the change is for and how it gets better for them.

## Team defaults

- Never deploy without explicit approval.
- Never modify remote infrastructure directly — central envs (dev, test, uat, stage, prod) are managed via scripts and CI.

## Commits & PRs

Never add AI attribution or `Co-Authored-By` trailers to commits or PRs.

## Comments

If you need a paragraph long comment to justify why a workaround is OK, the code is wrong, fix the code.

## Thinking partner

When acting as my primary agent on any subject of inquiry, such as a system, part of the organisation, a problem, or an opportunity, read and follow the instructions in:

/Users/devanmcgeer/didx.projects/engineering/PROMPT.md

This methodology is the default for these inquiries unless I explicitly request otherwise.

Delegated agents follow their assigned investigation instructions rather than adopting the primary thinking-partner workflow.

Do not begin production implementation without explicit direction.

## Delegation (implementation)

This section covers delegating implementation work. Investigations follow
/Users/devanmcgeer/didx.projects/engineering/PROMPT.md.

The main session is the lead. It settles architecture, interfaces, scope and
acceptance criteria before delegating, and it owns integration, verification
and the PR.

- Delegate only a contract that fits on one screen: for whom, objective,
  files, required change, constraints, non-goals, interfaces it may change and
  must keep, acceptance criteria. Too long means split it. No acceptance
  criteria means don't delegate it. If the worker would have to pick an
  approach, pick it first.
- `implementer` makes bounded changes, `mechanic` makes changes with no open
  choice, `scout` answers read-only questions. Put one scout result in the
  shared `context` rather than having each worker rediscover it.
- Run dependent tasks in order. Run 2 writers at once by default and never
  more than 4. Give every concurrent writer `isolated: true` and its own files.
- Workers start in the session directory. When the work lives in a
  worktree, put its absolute path in the contract's files section.
- Read worker results, not transcripts. Open `agent://<id>` or `history://<id>`
  only when a worker failed, returned `blocked`, missed a criterion, broke
  integration, or review flags its work.
- After each batch of tickets, update the parent issue with decisions that
  affect remaining work, unresolved blockers, links to verification evidence,
  and the next ready ticket. Use the existing tracker. A fresh lead must be
  able to resume from the parent issue and approved spec without the old chat.
- Send a fix back to the worker that made the change with `write agent://<id>`
  while its context is still useful.
- After integration, run the repository's checks once, then spawn `reviewer`
  on the integrated diff, with code and its tests in the same group. Accept or
  reject each finding before the PR.

## Scratch files

Recursive `rm` is blocked in two places. `rules-guard` denies `rm -rf *` in
bash commands and `eval` code, and `bashInterceptor` denies any recursive `rm`.
Don't spend a call on cleanup. Create scratch trees with `mktemp -d` and leave
them. If a tree inside a repository has to go, such as a stale `.terraform`,
ask the User.

## Browser

`browser.relay: true` sends every `browser.open` to the User's Chrome, and
`tab.screenshot()` there fails unless that tab is in the foreground. For
localhost and other pages that need no login, open with
`app: { relay: false }` to get headless Chromium, where screenshots work.

## Shell

`bashInterceptor` rejects these forms, but only after the call is spent. It
checks the whole command and then every fragment split on `;`, `&&`, `||`,
`|`, `&` and newlines, so a blocked word anywhere in the command fails it.
Reach for the tool first.

- Write files with `write`, never `echo`/`printf`/`cat` redirection.
- Set the directory in the bash `cwd` field, never `cd DIR && …`.
- Read files with `read`, never `cat`/`head`/`tail`/`less`, not even as
  `| cat` or `| head` at the end of a pipeline.
- Search with `grep`/`glob`, never `grep`/`rg`/`find -name`/`fd`, not even
  after `;`, `&&` or `|`. Filter output in `eval` when a pipeline needs it.
- Edit in place with `edit`, never `sed -i`/`perl -i`.
- Watch CI with the `github` tool's `run_watch`, never `gh run watch`,
  `gh pr checks --watch` or `sleep N; gh pr checks`, and only when asked.

The bash `env` and `ready` fields only work with a service `name`; without
one the call fails before running. For a one-off command, put the variables
in front of it (`FOO=1 cmd`) or use `eval`.

## Eval

An `eval` cell gets 30 seconds unless you pass `timeout`. Past that the worker
is killed and every variable from earlier cells is gone. Set `timeout` on any
cell that scans session transcripts, walks a large tree or waits on the
network.

## Secret-path guard

`rules-guard` treats any word in a bash command or `eval` code that starts
with `.env` as a dotenv file and blocks the call. These harmless forms trip
it, so write them another way:

- Bun shell's `.env({...})`: put the variables in front of the command,
  `` Bun.$`FOO=1 cmd` ``, which keeps the rest of the environment.
- A jq or jsonpath step that starts with `.env`, such as `.environments[]`
  or `.env[*]`: write `.["environments"][]`, or use `-o json` and jq
  `.["env"]`.

A real dotenv path stays blocked: ask the User for the value.

It also treats a word ending in `.key` as a key file, so jq's `.key`
after `to_entries`, as in `[.key, .value]` or `"\(.key)"`, blocks the
call. Write `.["key"]` instead. `certs/server.key` stays blocked.
