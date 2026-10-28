#!/usr/bin/env bash
# Claude Code reads ~/.claude/skills, not ~/.agents/skills: link each skill there on every apply.
# Real folders and links to elsewhere are left alone; links into ~/.agents/skills that dangle are removed.
set -euo pipefail

agents="$HOME/.agents/skills"
claude="$HOME/.claude/skills"
[ -d "$agents" ] || exit 0
mkdir -p "$claude"

for skill in "$agents"/*/; do
  name="$(basename "$skill")"
  link="$claude/$name"
  if [ ! -e "$link" ] && [ ! -L "$link" ]; then
    ln -s "$agents/$name" "$link"
  elif [ "$(readlink "$link" || true)" != "$agents/$name" ]; then
    echo "link-claude-skills: $link is not a link to $agents/$name; remove it to use the managed skill" >&2
  fi
done

for link in "$claude"/*; do
  [ -L "$link" ] || continue
  target="$(readlink "$link")"
  case "$target" in "$agents"/*) [ -e "$link" ] || rm -f "$link" ;; esac
done
