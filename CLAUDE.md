# CLAUDE.md

Onboarding manual for agents entering this repository. Operator persona, tone,
and tutoring rules live in `~/.claude/CLAUDE.md` (machine-root authority).

## WHY
A portable developer-environment vault. Clone to any machine, `stow` the
folders, and the editor/terminal/prompt come up identically. Optimized for
single-machine reproducibility, not multi-user distribution.

## WHAT
- `wow/` — shared stow package. `wow/.config/nvim/` is the Neovim config
  (LazyVim-based, has its own `CLAUDE.md`); `wow/.zshrc` is stowed to
  `~/.zshrc`; `wow/.config/` also holds `starship.toml`, `ghostty/`
  (`config` + `themes/matrix`), `wezterm/` and `mise/config.toml` (CLI tools
  for every machine).
- `wow-darwin/`, `wow-linux/` — per-OS stow packages, stowed next to `wow/`.
  Each has `.zshrc.d/os.zsh` (sourced first by `~/.zshrc`) and
  `.config/ghostty/os` (loaded last by the shared Ghostty config). Config only
  one OS needs goes here, never behind an OS check in `wow/`. Scripts are the
  exception: `wow/.wow/bin/wow-lib.sh` and `wow/.wow/Makefile` branch on
  `uname` because both OSes run the same jobs.
- `Brewfile`, `packages/arch.txt` — packages mise cannot install.
- `pkms/` — Personal knowledge submodule (private, gitignored content).
- `claude/` — Claude/agent config submodule (`mcgeerdev/.claude`). Tracks the
  live `~/.claude` repo: `AGENTS.md`, `rules/`, `settings.json`.
  Not a stow package. See "Submodules".
- `wow/.omp/agent/skills/` and `wow/.omp/agent/commands/` — the single store for
  agent skills and slash commands. `~/.claude/skills`, `~/.agents/skills` and
  `~/.claude/commands` are symlinks to them, created by `install.sh`. Manage
  lanes with `wow/.omp/agent/bin/skill-stage`; index in `skills/README.md`.
- `install.sh` — Stows `wow/` and `wow-<os>/` into `$HOME`, adds the agent
  links above, clones the zsh plugins into `~/.zsh`, runs `mise install`, sets
  `core.hooksPath`. Takes no arguments.
- `watch.sh` / `addKnowledge.cron` — pkms autocommit helpers.

## HOW

### Install / re-stow
```bash
./install.sh
```
Run it on a fresh machine or whenever you suspect drift; a second run changes
nothing. Anything real (not a link) where a link belongs is moved to a new
`~/.dotfiles-backup/<timestamp>.<random>/` first, and each move is printed.

### Edit a config
1. Edit the file under `<folder>/.config/...` directly — symlinks point here.
2. No rebuild step. Reload the relevant tool (`:Lazy sync`, `cmd+shift+,` in
   Ghostty, restart wezterm).

### Submodules
`pkms` and `claude` are separate repos. Neither is a stow package. Never stow
either: `stow claude` links the submodule's contents into `$HOME` directly,
giving you `~/AGENTS.md` and `~/skills` instead of anything under `~/.claude`.

Never commit pkms content from this repo; `.gitignore` already blocks it. Use
`watch.sh` / `addKnowledge.cron` for autocommit inside `pkms/`.

`~/.claude` is the working copy, and `claude/` here is a second checkout that
only exists to pin a commit. Edit agent config in `~/.claude`, commit and push
there, then advance the pointer:
```bash
git submodule update --remote claude && git add claude && git commit
```
On a fresh machine, clone the config into place rather than symlinking the
submodule, because `~/.claude` also holds untracked runtime state
(`sessions/`, `projects/`, `plugins/`):
```bash
git clone git@github.com:mcgeerdev/.claude.git ~/.claude
```

### Way of Work changes
Interactive changes, the owner's or an agent's in a session, go to `main`:
commit in the live checkout `~/.dotfiles` and push, or open a PR into
`main` from a worktree. The owner bypasses the `master` ruleset, so a
direct push works.

- The WOW jobs commit to `release/next`, checked out in the worktree
  `~/.dotfiles-release`. `~/.wow/bin/wow-worktree` creates it and merges
  `main` into it before every run; on conflicting lines `main` wins.
- One commit per change, conventional subject (`feat(wow): …`), 50/72,
  no AI attribution or `Co-Authored-By` trailers.
- Never `git rm` a file. `git mv` it to
  `archive/wow/YYYY-MM/<repo-relative-path>` and fix its references.
  `.DS_Store` is the exception: it never belongs in the repo, so delete it.
- Merging the release PR tags the next `YYYY.MM.N` from
  `.github/workflows/scripts/calver.sh`, publishes a GitHub release
  (notes = PR body), and GitHub deletes `release/next`. The next WOW job
  starts it again from `main`. `wow-sync` applies the merge locally.

## SUBSYSTEM POINTERS
- Neovim internals (LSP, plugins, keymaps): `wow/.config/nvim/CLAUDE.md`
- Plugin specs: `wow/.config/nvim/lua/plugins/`

## GUARDRAILS
- Never commit `pkms/`, `.env`, or anything under `obsidian/`.
- Never edit symlinked targets in `$HOME` directly — edit the source here so
  changes are tracked.
- `wow/.zshrc` is coupled to the Ghostty config: its `_repo_tab_title` precmd
  hook is gated on `TERM_PROGRAM == ghostty` and relies on
  `shell-integration-features = no-title`. Break either and tab titles silently
  stop updating.
- Commit style: see `~/.claude/rules/git-commit.md` (50/72, imperative).
