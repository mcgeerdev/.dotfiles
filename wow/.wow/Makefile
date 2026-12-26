# Way of Work control surface.
#
#   make start | stop | restart | status | logs | open
#
# Covers Dynacat and attentiond. Herdr is not here: it is a long-lived server
# with its own lifecycle, you attach to it with `herdr`, and starting it from a
# Makefile would fight it.

UNAME := $(shell uname -s)
OPEN := $(if $(filter Darwin,$(UNAME)),open,xdg-open)
COMPOSE := docker compose -f dynacat/docker-compose.yml
ATTN := bin/attn-daemon
DASHBOARD_URL := http://127.0.0.1:8080
ATTENTIOND_URL := http://127.0.0.1:7717

.PHONY: start stop restart status logs dashboard-logs attn-logs attn open \
	digest-install digest-uninstall digest-run patterns-run improve-run sync-run digest-status

# The whole stack, minus Herdr. attentiond first: Dynacat renders every widget
# as soon as it is up, and a daemon that is not listening yet leaves
# "connection refused" on the page until the next refresh.
start:
	@$(ATTN) start
	@$(COMPOSE) up -d
	@echo "dynacat:    $(DASHBOARD_URL)"

stop:
	@$(ATTN) stop
	@$(COMPOSE) down

restart:
	@$(ATTN) restart
	@$(COMPOSE) restart

# attentiond in the foreground, which is what you want in a Herdr pane: the log
# is in front of you and Ctrl-C is the off switch.
attn:
	@$(ATTN) run

logs:
	@$(ATTN) logs
	@echo
	@$(COMPOSE) logs --tail 20

attn-logs:
	@$(ATTN) logs -f

dashboard-logs:
	@$(COMPOSE) logs -f --tail 100

open:
	@$(OPEN) $(DASHBOARD_URL)

status:
	@echo "dynacat"
	@$(COMPOSE) ps --format '  {{.Name}}  {{.Status}}  {{.Ports}}' 2>/dev/null | grep . || echo "  not running"
	@printf '  %s  ' "$(DASHBOARD_URL)"
	@curl -fsS -o /dev/null -w 'HTTP %{http_code}\n' $(DASHBOARD_URL) 2>/dev/null || echo "unreachable"
	@echo
	@echo "attentiond"
	@$(ATTN) status
	@printf '  %s  ' "$(ATTENTIOND_URL)/health"
	@curl -fsS $(ATTENTIOND_URL)/health 2>/dev/null || echo "not running (Attention, Pull requests and All work will show an error)"
	@echo
	@echo
	@echo "herdr"
	@herdr status 2>/dev/null | sed 's/^/  /' || echo "  herdr not on PATH"
	@echo "  config: $${HERDR_CONFIG_PATH:-<HERDR_CONFIG_PATH unset, falling back to ~/.config/herdr/config.toml>}"

# WOW automation schedulers: LaunchAgents on macOS, systemd user timers on
# Linux. Plists are rendered (@HOME@ substituted) and units copied, not
# stowed: launchd's handling of symlinked plists varies by macOS version.
# WOW_SKIP lets wow-sync reinstall the others without booting out (killing)
# itself on macOS; on Linux it only leaves that label's units unchanged.
WOW_LABELS := wow.usage-digest wow.wow-improve wow.usage-patterns wow.wow-sync
WOW_SKIP ?=

ifeq ($(UNAME),Darwin)

digest-install:
	@for l in $(WOW_LABELS); do \
	  if [ "$$l" = "$(WOW_SKIP)" ]; then echo "skipped: $$l"; continue; fi; \
	  sed "s|@HOME@|$(HOME)|g" launchd/$$l.plist > $(HOME)/Library/LaunchAgents/$$l.plist; \
	  chmod 644 $(HOME)/Library/LaunchAgents/$$l.plist; \
	  launchctl bootout gui/$$(id -u)/$$l 2>/dev/null || true; \
	  launchctl bootstrap gui/$$(id -u) $(HOME)/Library/LaunchAgents/$$l.plist; \
	  echo "installed: $$l"; \
	done

digest-uninstall:
	@for l in $(WOW_LABELS); do \
	  launchctl bootout gui/$$(id -u)/$$l 2>/dev/null || true; \
	  rm -f $(HOME)/Library/LaunchAgents/$$l.plist; \
	done

# Run now, through the same launchd identity the schedules use.
digest-run:
	@launchctl kickstart gui/$$(id -u)/wow.usage-digest

patterns-run:
	@launchctl kickstart gui/$$(id -u)/wow.usage-patterns

improve-run:
	@launchctl kickstart gui/$$(id -u)/wow.wow-improve

sync-run:
	@launchctl kickstart gui/$$(id -u)/wow.wow-sync

digest-status:
	@for l in $(WOW_LABELS); do \
	  echo "$$l"; \
	  launchctl print gui/$$(id -u)/$$l 2>/dev/null \
	    | awk '/^\t(state|last exit code) =/' | grep . || echo "  not installed"; \
	done

else

SYSTEMD_USER := $(or $(XDG_CONFIG_HOME),$(HOME)/.config)/systemd/user

digest-install:
	@mkdir -p $(SYSTEMD_USER)
	@for l in $(WOW_LABELS); do \
	  if [ "$$l" = "$(WOW_SKIP)" ]; then echo "skipped: $$l"; continue; fi; \
	  install -m 644 systemd/$$l.service systemd/$$l.timer $(SYSTEMD_USER)/; \
	  systemctl --user daemon-reload; \
	  systemctl --user enable --now $$l.timer; \
	  echo "installed: $$l"; \
	done

digest-uninstall:
	@for l in $(WOW_LABELS); do \
	  systemctl --user disable --now $$l.timer 2>/dev/null || true; \
	  rm -f $(SYSTEMD_USER)/$$l.service $(SYSTEMD_USER)/$$l.timer; \
	done
	@systemctl --user daemon-reload

# Run now, as a service of the user manager, like the timers do.
digest-run:
	@systemctl --user start --no-block wow.usage-digest.service

patterns-run:
	@systemctl --user start --no-block wow.usage-patterns.service

improve-run:
	@systemctl --user start --no-block wow.wow-improve.service

sync-run:
	@systemctl --user start --no-block wow.wow-sync.service

digest-status:
	@for l in $(WOW_LABELS); do \
	  echo "$$l"; \
	  if systemctl --user cat $$l.timer >/dev/null 2>&1; then \
	    systemctl --user show -p NextElapseUSecRealtime -p ActiveState $$l.timer | sed 's/^/  /'; \
	    systemctl --user show -p Result -p ExecMainStatus $$l.service | sed 's/^/  /'; \
	  else echo "  not installed"; fi; \
	done

endif
