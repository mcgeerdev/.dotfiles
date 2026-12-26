# .dotfiles
This is a central place to store my nvim developer experience setup.
This repo is to manage my vim experience in a single repo so that I can clone the repo to any machine then stow the contents to have my setup of nvim on any linux distro.

## Install

The same steps on macOS and Arch Linux. Clone to `~/.dotfiles`, then:

```sh
brew bundle                                        # macOS: Brewfile
sudo pacman -S --needed - < packages/arch.txt      # Arch: packages/arch.txt
./install.sh
```

`install.sh` stows `wow/` and this OS's package into `$HOME`, clones the zsh
plugins into `~/.zsh`, and runs `mise install`. On Linux, make zsh the login
shell with `chsh -s /usr/bin/zsh`.

## Layout

- `wow/`: shared by every machine.
- `wow-darwin/`, `wow-linux/`: what only one OS needs, stowed over the same
  paths. `~/.zshrc.d/os.zsh` holds shell settings, and `~/.config/ghostty/os`
  holds Ghostty settings, which the shared Ghostty config loads last.
- `wow/.config/mise/config.toml`: command-line tools for both OSes. Add one
  with `mise use -g <tool>`; the file is a link, so the change lands here.
- `Brewfile`, `packages/arch.txt`: what mise cannot install.
- `~/.zshrc.local`: untracked, sourced near the end of `~/.zshrc`, for what
  one machine needs and the repository must not hold.

Check for a tool before using it in the shared `.zshrc`, as in
`(( $+commands[fzf] )) && …`. When behaviour differs by OS, define it in
both `os.zsh` files, as `notify` is.

## Prerequisites
- Lua
- Neovim
- Stylua (mise)
- Nerdfonts
- Stow (for install script)
- Ripgrep (mise; Telescope `live_grep` depends on it)
- Gitleaks (mise; the pre-commit secret scan refuses to run without it)

## Secret scanning

This repo is public, so a committed credential is published the moment it is
pushed and rewriting history does not take it back. `githooks/pre-commit` runs
`gitleaks` over the staged diff and refuses the commit on a finding. It also
refuses when `gitleaks` is missing, rather than passing everything through
unscanned.

`install.sh` points Git at the directory. On a clone that skipped it:

```sh
git config core.hooksPath githooks
```

A false positive goes in `.gitleaksignore` as the fingerprint the finding
prints. `git commit --no-verify` skips the hook for one commit.


## TODOS
[] Add auto imports for golang - The packages should automatically be imported after being called in the methods.

[] Add git actions - Push, Pull, Stash, Rebase

[] 


## Mac Productivity Apps

- RayCast - Upgraded mac search: `CMD` + `SPACE`
- Rectangle - Window management with the keyboard
- Ghostty - GPU-accelerated native terminal; config managed in this repo
