---
name: tern-agents
description: Start, message, watch and close omp agents in other Tern tabs. Use when the user says "spin up an agent in a new tab", "tell the agent in the other tab", "send this to the other agent", "what is that agent waiting for?" or "kill that agent". Not for subagents started with the task tool.
---

# Agents in Tern tabs

These commands are current for tern 1.0.6, so you don't need `tern --help`. A block is one pane, and its id is what `send`, `capture`, `rename` and `close` take. `$TERN_PANE` holds your own block id when you run inside Tern.

## Start an agent

Put a long brief in a file and point the prompt at it. Then:

```sh
tern new tab --cwd /abs/dir --keep-open --json -- /opt/homebrew/bin/omp \
  "Read @/abs/path/BRIEF.md and follow it. Report to block $TERN_PANE with tern send."
```

- Use the absolute path. A bare `omp` resolves to `~/.local/bin/omp`, an abandoned 18.8.6 install. Both agents started that way on 2026-12-06 ran it, and `agent://` messages from the 19.x lead to them failed.
- The agent starts on the `default` role in `config.yml`. Add `--model` and `--thinking` only when the user names them.
- The output is `{"session": …, "tab": …, "block": …}`. Keep `block`.
- Name the tab: `tern rename <block> "DR experiments (mono)"`.

## Send a message

Type the text, then press Enter as a separate command:

```sh
tern send <block> text "Engineering lead: <one-paragraph message>"; sleep 1; tern send <block> keys Enter
```

Start each message with your role so the agent can tell it apart from the user. The agent replies the same way, to the block id you gave it.

## Read its screen

An omp block needs `--surfaces`. Without it, `capture` prints nothing. The output is the whole scrollback (1,390 lines on 2026-12-07), so save it and read the end:

```sh
f=$(mktemp); tern capture <block> --surfaces >"$f"; echo "$f"
```

Then `read` the last 40 to 60 lines of `$f`. `Waiting for your answer…` near the end means the agent is blocked on a question.

Don't use `tern wait <block> --until idle=MS` on an omp block. The TUI keeps redrawing while it waits for input, so the wait runs to its timeout. To wait for a reply, sleep 20 to 60 seconds and capture again.

## Close it

Ask the agent to clean up what it started, such as clusters, port-forwards and worktrees, and to tell you when it's done. Then run `tern close <block>`.
