# wow-lib.sh — sourced by the WOW job scripts and wow-signals, not executed.
# Papers over macOS/Linux differences: cache dir, job lock, BSD vs GNU date.

# mise shims last: gitleaks (pre-commit hook) lives only there, and an
# inactive shim such as gh must not shadow the Homebrew binary.
export PATH="$HOME/.local/bin:/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:$HOME/.local/share/mise/shims"

if [[ $(uname -s) == Darwin ]]; then
  WOW_CACHE="$HOME/Library/Caches"
else
  WOW_CACHE="${XDG_CACHE_HOME:-$HOME/.cache}"
fi
export WOW_CACHE
mkdir -p "$WOW_CACHE"

# One WOW job at a time: they share the release worktree, and wow-sync's
# reinstall would kill a job mid-run. Re-runs the calling script holding the
# lock, so guards see finished work. Usage: wow_lock "$0" "$@"
wow_lock() {
  [[ -z ${WOW_LOCKED:-} ]] || return 0
  export WOW_LOCKED=1
  if [[ $(uname -s) == Darwin ]]; then
    exec lockf -k -t 7200 "$WOW_CACHE/wow-jobs.lock" "$@"
  else
    exec flock -w 7200 "$WOW_CACHE/wow-jobs.lock" "$@"
  fi
}

if date --version >/dev/null 2>&1; then
  # GNU date
  wow_monday() { date -d "-$(( $(date +%u) - 1 )) days" +%F; }
  wow_epoch_utc_day() { date -u -d "$1 00:00:00" +%s; }
  wow_fmt_epoch() { date -d "@$1" "+$2"; }
  wow_fmt_epoch_utc() { date -u -d "@$1" "+$2"; }
else
  # BSD date
  wow_monday() { date -v-"$(( $(date +%u) - 1 ))"d +%F; }
  wow_epoch_utc_day() { date -j -u -f '%F %T' "$1 00:00:00" +%s; }
  wow_fmt_epoch() { date -r "$1" "+$2"; }
  wow_fmt_epoch_utc() { date -u -r "$1" "+$2"; }
fi

# Previous calendar month, %Y-%m. Pure arithmetic on the current year and
# month, so the 31st cannot overflow. Optional arg: a YYYY-MM-DD "today".
wow_last_month() {
  local today="${1:-$(date +%F)}" y m
  y=$((10#${today:0:4}))
  m=$((10#${today:5:2}))
  if (( m == 1 )); then y=$((y - 1)); m=12; else m=$((m - 1)); fi
  printf '%04d-%02d\n' "$y" "$m"
}
