# macOS only. Stowed from wow-darwin/ to ~/.zshrc.d/os.zsh; ~/.zshrc sources it
# before anything else.

export PATH="/opt/homebrew/bin:/opt/homebrew/opt/libpq/bin:$PATH"

alias tailscale="/Applications/Tailscale.app/Contents/MacOS/Tailscale"

# notify TITLE MESSAGE
notify() {
  terminal-notifier -title "$1" -message "$2" -sound Crystal
}
