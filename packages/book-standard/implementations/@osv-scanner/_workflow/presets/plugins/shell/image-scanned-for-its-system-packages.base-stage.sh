#!/usr/bin/env bash
# Why: every Dockerfile git keeps among the patterns before the first -- is built to its base stage
# and its image scanned, each build sending the folder --context names, the unit's by default. A
# pattern @<file> stands for the patterns that file holds, one a line, so the presets can hand over
# a place they generate.
set -euo pipefail
if ((BASH_VERSINFO[0] * 100 + BASH_VERSINFO[1] >= 404)); then
  shopt -s inherit_errexit
fi

readonly IMAGE='audit-image:base'
readonly SETTINGS='osv-scanner.toml'
readonly SYNOPSIS='[--context <folder>] <pattern>|@<file>... [-- <flag>...]'
readonly USAGE="usage: image-scanned-for-its-system-packages.base-stage.sh ${SYNOPSIS}"

main() {
  local -a pathspecs=()
  # Why: the image's own system is no dependency the project ships, so its scan checks no licence.
  local -a scan=(osv-scanner scan image)
  local context='.'
  local pattern
  local dockerfile
  local dockerfiles
  local status=0

  while ((${#} > 0)) && [[ ${1} != -- ]]; do
    if [[ ${1} == --context ]] && ((${#} > 1)); then
      context="${2}"
      shift 2
      continue
    fi
    if [[ ${1} == @* ]]; then
      while IFS= read -r pattern || [[ -n ${pattern} ]]; do
        if [[ -n ${pattern} ]]; then
          pathspecs+=("${pattern}")
        fi
      done <"${1#@}"
    else
      pathspecs+=("${1}")
    fi
    shift
  done
  # Why: the words after `--` are the scan's own flags, which the presets give.
  if ((${#} > 1)); then
    shift
    scan+=("${@}")
  fi

  if ((${#pathspecs[@]} == 0)); then
    printf '%s\n' "${USAGE}" >&2
    exit 2
  fi

  # Why: an image's scan finds the unit's settings only when given them.
  if [[ -f ${SETTINGS} ]]; then
    scan+=(--config "${SETTINGS}")
  fi

  dockerfiles="$(git ls-files --cached --others --exclude-standard -- "${pathspecs[@]}")"
  while IFS= read -r dockerfile; do
    # Why: git still lists a file deleted but not yet committed.
    if [[ ! -e ${dockerfile} ]]; then
      continue
    fi
    docker build --quiet --target base --tag "${IMAGE}" --file "${dockerfile}" "${context}"
    "${scan[@]}" "${IMAGE}" || status=$?
    # Why: docker reports a removal that fails on its own standard error, and a failed scan's result
    # is the script's.
    docker rmi "${IMAGE}" >/dev/null || true
  done <<<"${dockerfiles}"

  exit "${status}"
}

main "$@"
