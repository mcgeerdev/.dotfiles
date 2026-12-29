# Linux only. Stowed from wow-linux/ to ~/.zshrc.d/os.zsh; ~/.zshrc sources it
# before anything else.

# notify TITLE MESSAGE
notify() {
  notify-send "$1" "$2"
}
