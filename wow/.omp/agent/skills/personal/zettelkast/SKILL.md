---
name: zettelkast
description: Cast an idea, a short thought or a whole discussion into the project's Zettelkasten at <project>/docs/ideas, with the research needed to start the work cold. Use when the user says "zettelkast", "cast this", "save this idea", "capture this discussion", or asks to review the ideas vault.
---

# Zettelkast

Turn what the user said into atomic notes, linked with reasons, plus a proposal and a research file when there is something to do. The user rarely writes notes. They read them in Obsidian and hand them to worker agents, so write for a reader with little time and an agent with no context.

Templates live in this skill's `templates/` directory. `zk` means `bun <this skill's directory>/scripts/zk.ts`, run from the session's working directory, not from the skill directory.

## Where notes go

Run `zk vault --init` from the session's working directory. It prints the vault and creates `docs/ideas/` when it is missing.

- The vault is `<project>/docs`, where `<project>` is the first directory under `~` on the path to the working directory. `~/didx.projects/mono/apps/me` writes to `~/didx.projects/docs`.
- If it exits with code 2, the working directory is `~` or outside it. Ask which project, then rerun with `--cwd ~/<project>`.
- Links never cross vaults. When an idea also concerns another project, name that project in plain text.

```text
<project>/docs/ideas/
├── ideas.base              # Obsidian Bases views
├── notes/                  # notes and index notes, flat
└── proposals/
    └── completed/          # done or dropped proposals with their research files
```

## File types

| Type | Holds | File | Template |
|---|---|---|---|
| `note` | One claim, question or observation. The title is the claim as one sentence. | `notes/YYYYMMDDHHmm-slug.md` | `templates/note.md` |
| `index` | A note about notes: an intro line, an `up` link, then links with reasons. | `notes/index-<theme>.md`, top one `notes/INDEX.md` | `templates/index.md` |
| `proposal` | Something to act on: current state, smallest slice of value, next step. | `proposals/YYYYMMDDHHmm-slug.md` | `templates/proposal.md` |
| `research` | Everything needed to start the proposal cold. One per proposal, same ID and slug. | `proposals/YYYYMMDDHHmm-slug-research.md` | `templates/research.md` |

Get IDs with `zk ids <n>`: one per new note and one per new proposal. A research file reuses its proposal's ID and slug. The slug is kebab-case, at most six words, taken from the title. Every file name in the vault is unique, so `[[name]]` links survive moves.

Tag company-wide problems, internal conflicts and gaps for the executive team as `org/conflict`, `org/gap` or `org/friction`, as many as apply. Tag ideas about the user's own way of work, pay or struggles as `personal/<topic>`, and link to existing documents in the vault, such as `related-to-me/`, instead of copying them. Tags go in the `tags` property without `#`.

## Rules

- **Links have reasons.** In a note's or index note's `## Links` and a proposal's `## Evidence`, every line is `- <relation> [[<name>|<title>]] because <reason>`. Relations: `supports`, `contradicts`, `extends`, `example-of`, `answers`, `part-of`. Skip a link you cannot give a reason for.
- **Links point outward.** Obsidian shows backlinks. Proposals link to notes. Notes never link to proposals.
- **Never rewrite another note's body.** Append a dated `## Update YYYY-MM-DD` section at the end, bump `updated`, and list the note in the report. A note that holds two claims splits into two new notes, and the old note keeps one line linking both.
- **Proposals are state.** Rewrite `Current state` and `Next step` freely and bump `tended`. In the research file, append to `## Updates` and never edit earlier claims.
- **Provenance.** Every claim in a research file starts with `[observed]` (seen in code or tool output, with `path:line` or the command), `[reported]` (said by the user, cited as `user, <date>`, or by a document, with its link) or `[inferred]` (your conclusion, with the facts it rests on). An `[inferred]` claim becomes `[observed]` only after you check it. These tags replace the source format in `research`. A claim a decision rests on that has only one source says so.
- **Do not invent.** A section you cannot fill says `Unknown` and why. A property you cannot fill is `[]` for a list and `unknown` otherwise. The gap goes under the research file's Open questions. No template placeholder survives. `## Outcome` stays empty until the proposal closes.
- **People.** Describe systems, processes, teams and incentives. Never name a person or describe a person's character in any file. When quoting the user, replace a name with the person's team or role and drop judgements of character.
- **Reference, do not copy.** Link to repositories, pull requests, tickets and documents with access notes. Redact secrets and personal data.
- **One question per run at most.** Ask only when the input cannot be understood, or the working directory has no project. Infer everything else, and record the rest as open questions.

## Cast

Use on a one-line idea, a short thought or at the end of a discussion.

1. Run `zk vault --init`. Note the vault path.
2. Read what exists: list `notes/` and `proposals/`, and read `INDEX.md` and any `index-*` notes.
3. Gather context. The user casts short ideas so that you do this work.
   - Read `skill://research` and follow its rules on dates, contradictions and unknowns. Write its output into the research file, not `docs/research/`.
   - Read the repositories the idea touches, under the project directory, before searching the web. For how a system behaves, follow `skill://how`. For why something was decided, follow `skill://why`. If the project has no code for the idea, skip both.
   - Research each unknown. One that research cannot settle goes under Open questions, marked `[blocking]` or `[deferred]`, with how to settle it.
4. Split the input and findings into claims. A claim passes if it can be titled as one sentence. Write at most 7 new notes per run.
5. For each claim, search `ideas/` for its key terms in names, titles, tags and bodies. If the claim exists, append an `## Update` to that note or link to it. Otherwise write a new note from the template.
6. If the input is about doing something, search `proposals/` for it. Update the existing proposal, or write a new proposal and research file. Link the proposal's `## Evidence` to the notes behind it.
7. Give each new note 1 to 5 reasoned links. A note with nothing worth linking to stays unlinked and goes in the report as an orphan.
8. Add each new note to the best-fitting index note with a `part-of` line. Create index notes when a trigger below fires. If no index note exists and no trigger fires, skip this step.
9. Write every file following `skill://technical-writing`, then `skill://unslop` as the last pass.
10. Run `zk lint`. Fix every `ERROR` in files you touched. Rerun until it reports none.
11. Read back the files you wrote, then report from disk following `skill://principle-prove-it-works`: the vault path, each file created, each file changed and what changed, and the lint warnings. Offer to delete the files created in this run. Keep them if the user does not answer.

Casting the same input twice must create no files. Follow `skill://principle-make-operations-idempotent`. The search in steps 5 and 6 is the check. A cast that finds nothing new changes nothing and says so.

## Index notes

| Event | Trigger | Action |
|---|---|---|
| First index note on a theme | A search on the theme returns more than about 10 notes, and you cannot name the best 5 without reading them | Write `index-<theme>` linking the core notes |
| `INDEX` | A second index note exists | Write `INDEX` linking every top-level index note. Set their `up` to `"[[INDEX]]"` |
| Parent index note | `INDEX` links more than about 10 index notes, or 2 or more share a parent theme | Write a parent `index-<theme>`, move the child links into it, set the children's `up` to it, and link it from `INDEX` |
| Split | An index note holds two clear sub-themes | Move one sub-list into a new index note and leave a `part-of` link behind |

Index notes are the only files whose `## Links` you may reorganise. Never create one before its trigger fires.

## Changing a proposal's status

Status values: `captured`, `shaping`, `ready` (every section filled, riskiest assumption tested or accepted), `active`, `parked`, `done`, `dropped`.

When the user says a proposal is done or dropped:

1. Set `status` and `tended`, and fill `## Outcome` with what happened. If the repository disagrees with the user's account, record both.
2. Write each lesson as a new note, and link to it from `## Outcome`. A result alone, such as a metric that moved, stays in `## Outcome`.
3. Append an `## Update` to notes the outcome makes stale, and an entry to the research file's `## Updates`.
4. Move the proposal and its research file into `proposals/completed/` with `mv`.
5. Run `zk lint` and report.

Write tickets only when the user asks, following `skill://to-tickets`.

## Review

Only when the user asks.

1. Run `zk vault`. If `docs/ideas/` does not exist, say so and stop. Otherwise run `zk lint`.
2. Report every lint finding, grouped by file. The warnings cover orphans, seedling notes untouched for 30 days and active proposals untended for 14 days.
3. Read the notes and look for two notes that make the same claim, and index notes that need a split.
4. Propose one fix per file: link, merge, split, rename, promote maturity, park or drop. Leave files outside `ideas/` to the user. Apply only the fixes the user accepts.
