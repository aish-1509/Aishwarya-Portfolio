#!/bin/zsh
# Test build inside the sandbox: webpack production build + the Tailwind layers (compiled separately).
# Builds the project this script lives in (so a copy of the project builds itself). At most two builds run at
# once on the machine: each takes one of two lock slots and waits for a free one.
cd "${0:A:h}/../.." || exit 1
LOG="/tmp/aa-qa-build-${PWD:t}.log"
slot=""
while [[ -z $slot ]]; do
  for s in 1 2; do
    if mkdir "/tmp/aa-build-slot-$s" 2>/dev/null; then slot=$s; break; fi
    # A slot left behind by a build that died more than 15 minutes ago is free again.
    if [[ -n $(find "/tmp/aa-build-slot-$s" -maxdepth 0 -mmin +15 2>/dev/null) ]]; then rmdir "/tmp/aa-build-slot-$s" 2>/dev/null; fi
  done
  [[ -z $slot ]] && sleep 4
done
trap 'rmdir "/tmp/aa-build-slot-$slot" 2>/dev/null' EXIT
NEXT_TELEMETRY_DISABLED=1 npx next build --webpack > "$LOG" 2>&1
code=$?
if [[ $code != 0 ]]; then tail -40 "$LOG"; echo "BUILD FAILED ($code)"; exit $code; fi
grep -E "Compiled|✓ Generating" "$LOG" | tail -2
node "${0:A:h}/tw-build.cjs"
