#!/bin/zsh
# Run one QA suite against this copy's production build (scripts/qa/build.sh first). At most four suites run on
# the machine at once: each takes one of four lock slots and waits for a free one.
#   scripts/qa/test.sh scripts/qa/tests/roots.cjs [outDir]
cd "${0:A:h}/../.." || exit 1
suite=${1:A}
out=${2:-/tmp/aa-e/out-${PWD:t}/${suite:t:r}}
E=/tmp/aa-browser/node_modules/electron/dist/Electron.app/Contents/MacOS/Electron
slot=""
while [[ -z $slot ]]; do
  for s in 1 2 3 4; do
    if mkdir "/tmp/aa-test-slot-$s" 2>/dev/null; then slot=$s; break; fi
    if [[ -n $(find "/tmp/aa-test-slot-$s" -maxdepth 0 -mmin +25 2>/dev/null) ]]; then rmdir "/tmp/aa-test-slot-$s" 2>/dev/null; fi
  done
  [[ -z $slot ]] && sleep 3
done
trap 'rmdir "/tmp/aa-test-slot-$slot" 2>/dev/null' EXIT
PROD=1 "$E" scripts/qa/run.cjs "$suite" "$out"
