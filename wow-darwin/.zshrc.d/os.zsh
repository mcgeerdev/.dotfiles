# macOS only. Stowed from wow-darwin/ to ~/.zshrc.d/os.zsh; ~/.zshrc sources it
# before anything else.

export PATH="/opt/homebrew/bin:/opt/homebrew/opt/libpq/bin:$PATH"

# notify TITLE MESSAGE
notify() {
  terminal-notifier -title "$1" -message "$2" -sound Crystal
}
