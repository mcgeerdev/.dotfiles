#!/usr/bin/env bash
# Link everything in wow/ and in this OS's package (wow-darwin/ or wow-linux/)
# into $HOME, add the agent links stow cannot own, clone the zsh plugins,
# install the mise tools, and point Git at the tracked hooks. Run it whenever
# you suspect drift. On a machine that is already in sync it changes nothing.
#
# A real file or directory where a link belongs is moved to
# ~/.dotfiles-backup/<timestamp>.<random>/ before linking, so nothing is lost.
set -euo pipefail

repo="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
backup="" # created on first use, unique per run

# wow/ is shared; wow-<os>/ holds what only this OS needs.
packages=(wow)
os_package="wow-$(uname -s | tr '[:upper:]' '[:lower:]')"
[ -d "$repo/$os_package" ] && packages+=("$os_package")

# Sourced by ~/.zshrc from ~/.zsh/<name>. name|repository
ZSH_PLUGINS="
fzf-tab|https://github.com/Aloxaf/fzf-tab
zsh-autosuggestions|https://github.com/zsh-users/zsh-autosuggestions
zsh-syntax-highlighting|https://github.com/zsh-users/zsh-syntax-highlighting
"

# These sit inside ~/.claude (its own git repo) and ~/.agents (shared with other
# tools), so stow would fight over them. link|store, both relative to $HOME.
AGENT_LINKS="
.agents/skills|.omp/agent/skills
.claude/skills|.omp/agent/skills
.claude/commands|.omp/agent/commands
"

# Directories the repo owns outright. A real one in $HOME is moved aside whole
# so stow links the directory itself; merging in strangers' files (Omarchy's
# LazyVim plugin specs in ~/.config/nvim) would load them alongside ours.
OWNED_DIRS="
.config/nvim
"

backup_path() { # path relative to $HOME
  if [ -z "$backup" ]; then
    mkdir -p "$HOME/.dotfiles-backup"
    backup="$(mktemp -d "$HOME/.dotfiles-backup/$(date +%Y%m%d-%H%M%S).XXXX")"
  fi
  mkdir -p "$(dirname "$backup/$1")"
  mv "$HOME/$1" "$backup/$1"
  echo "moved ~/$1 to $backup/$1"
}

# Stow aborts outright when a real directory sits where a package has a file,
# so move those first. Only walk where $HOME has a real directory: everywhere
# else stow links the whole directory and never looks inside.
move_dirs_over_files() { # package, path relative to it (empty for the top)
  local pkg="$1" entry rel
  for entry in "$repo/$pkg/${2:+$2/}"* "$repo/$pkg/${2:+$2/}".[!.]*; do
    [ -e "$entry" ] || [ -L "$entry" ] || continue
    rel="${2:+$2/}$(basename "$entry")"
    [ -d "$HOME/$rel" ] && [ ! -L "$HOME/$rel" ] || continue
    if [ -d "$entry" ] && [ ! -L "$entry" ] && ! grep -qxF "$rel" <<< "$OWNED_DIRS"; then
      move_dirs_over_files "$pkg" "$rel"
    else
      backup_path "$rel"
    fi
  done
}

# 1. Stow each package. A dry run lists what else blocks it; move those aside,
# then stow. One package per stow call: restowing several at once aborts with
# "unstow_contents() called with invalid target" where a directory is still
# folded into another package.
# Without a real ~/.config, stow links the whole directory into wow/, and every
# other program's config would be written into the repo.
mkdir -p "$HOME/.config"
for pkg in "${packages[@]}"; do
  move_dirs_over_files "$pkg" ""
  conflicts="$(
    { stow -n -d "$repo" -t "$HOME" -R "$pkg" 2>&1 || true; } | sed -nE \
      -e 's/^  \* cannot stow .* over existing target (.+) since .*/\1/p' \
      -e 's/^  \* existing target is not owned by stow: (.+)$/\1/p' \
      -e 's/^  \* existing target is stowed to a different package: (.+) => .*/\1/p'
  )"
  while IFS= read -r path; do
    [ -n "$path" ] && backup_path "$path"
  done <<< "$conflicts"
  stow -d "$repo" -t "$HOME" -R "$pkg"
done

# 2. Agent links into the skill and command store.
while IFS='|' read -r rel store; do
  [ -n "$rel" ] || continue
  # One ../ per directory between $HOME and the link.
  target="$(dirname "$rel" | sed -E 's#[^/]+#..#g')/$store"
  [ -d "$HOME/$store" ] || { echo "error: ~/$store is missing after stow" >&2; exit 1; }
  if [ -L "$HOME/$rel" ] && [ "$(readlink "$HOME/$rel")" = "$target" ]; then
    continue
  fi
  if [ -L "$HOME/$rel" ]; then
    rm "$HOME/$rel"
  elif [ -e "$HOME/$rel" ]; then
    backup_path "$rel"
  fi
  mkdir -p "$(dirname "$HOME/$rel")"
  ln -s "$target" "$HOME/$rel"
  echo "linked ~/$rel -> $target"
done <<< "$AGENT_LINKS"

# 3. core.hooksPath is local config, so a fresh clone has no secret scan until
# this runs. Before the network steps, so a failed clone cannot skip it.
git -C "$repo" config core.hooksPath githooks

# 4. zsh plugins. Cloned once; update one with `git -C ~/.zsh/<name> pull`.
while IFS='|' read -r name url; do
  [ -n "$name" ] || continue
  [ -d "$HOME/.zsh/$name" ] && continue
  git clone --quiet --depth 1 "$url" "$HOME/.zsh/$name"
  echo "cloned ~/.zsh/$name"
done <<< "$ZSH_PLUGINS"

# 5. Tools from ~/.config/mise/config.toml, which step 1 just linked.
if command -v mise >/dev/null 2>&1; then
  mise install --yes
else
  echo "install: mise is missing, so the tools in ~/.config/mise/config.toml are not installed" >&2
fi

echo "install: ${packages[*]} stowed, agent links in place"
