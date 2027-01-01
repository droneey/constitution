#!/usr/bin/env bash
# Why: quint run reads one module at a time, so each file it is handed that joins its invariants in
# `val invariants` is explored apart; a test, or a module of definitions alone, holds none:
# quint test runs the first, and the files that import the second parse it.
set -euo pipefail
if ((BASH_VERSINFO[0] * 100 + BASH_VERSINFO[1] >= 404)); then
  shopt -s inherit_errexit
fi

readonly USAGE='usage: invariants-checked-by-a-simulation-run.sh <traces> <steps> <file>...'

# Why: with no evaluator under QUINT_HOME, quint run fetches one and checks it against nothing.
require_evaluator() {
  if [[ -z "${QUINT_HOME:-}" ]] ||
    ! compgen -G "${QUINT_HOME}/rust-evaluator-v*/quint_evaluator" >/dev/null; then
    printf 'no Rust evaluator under QUINT_HOME (%s): install the one the lockfile checks\n' \
      "${QUINT_HOME:-unset}" >&2
    exit 2
  fi
}

main() {
  local traces
  local steps
  local file

  if ((${#} < 3)); then
    printf '%s\n' "${USAGE}" >&2
    exit 2
  fi

  traces="${1}"
  steps="${2}"
  shift 2

  for file in "$@"; do
    if grep -Eq '^[[:space:]]*val[[:space:]]+invariants[[:space:]]*=' -- "${file}"; then
      require_evaluator
      quint run "${file}" --backend=rust --invariant=invariants \
        --max-samples="${traces}" --max-steps="${steps}" --verbosity=1
    fi
  done
}

main "$@"
