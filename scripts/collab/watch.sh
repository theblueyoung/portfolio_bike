#!/bin/sh
# Heartbeat = pushed commits. Prints each agent's idle minutes; STALE after $1 (default 90) minutes.
limit=${1:-90}
cd "$(dirname "$0")/../.." || exit 1
git fetch -q origin || { echo "fetch failed"; exit 1; }
now=$(date +%s)
for pair in local:origin/assets/3d-production cloud:origin/claude/inspiring-meitner-ntynz7; do
  who=${pair%%:*}; ref=${pair#*:}
  age=$(( (now - $(git log -1 --format=%ct "$ref")) / 60 ))
  [ "$age" -gt "$limit" ] && state=STALE || state=OK
  echo "$who $state ${age}m $(git log -1 --format='%h %s' "$ref")"
done
pgrep -f 'codex exec' >/dev/null && echo "pm running" || echo "pm idle (runs on request)"
