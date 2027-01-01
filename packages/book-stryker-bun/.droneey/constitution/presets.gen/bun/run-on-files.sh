#!/usr/bin/env bash
# Why: the command gets the unit's files git keeps that match the patterns before the first --,
# untracked ones it does not ignore among them, but none of the folders after the second -- and
# none of a unit below this one, a folder that holds its own constitution.yaml and runs its own
# checks, and no file deleted but not yet committed, which git still lists. A tool handed the
# list reads only those files, never walking the folders git ignores. A pattern @<file> stands for
# the patterns that file holds, one a line, so the presets can hand over a place they generate.
set -euo pipefail
if ((BASH_VERSINFO[0] * 100 + BASH_VERSINFO[1] >= 404)); then
  shopt -s inherit_errexit
fi

readonly SYNOPSIS='<pattern>|@<file>... -- <command> [<argument>...] [-- <folder>...]'
readonly USAGE="usage: run-on-files.sh ${SYNOPSIS}"

log() {
  printf '%s\n' "$*" >&2
}

existing_files() {
  local file

  while IFS= read -r -d '' file; do
    if [[ -e ${file} ]]; then
      printf '%s\0' "${file}"
    fi
  done
}

main() {
  local -a pathspecs=()
  local -a command=()
  local folder
  local declaration
  local declarations
  local pattern

  while (($# > 0)) && [[ $1 != -- ]]; do
    if [[ $1 == @* ]]; then
      while IFS= read -r pattern || [[ -n ${pattern} ]]; do
        if [[ -n ${pattern} ]]; then
          pathspecs+=("${pattern}")
        fi
      done <"${1#@}"
    else
      pathspecs+=("$1")
    fi
    shift
  done

  if (($# == 0)) || ((${#pathspecs[@]} == 0)); then
    log "${USAGE}"
    exit 2
  fi

  shift

  while (($# > 0)) && [[ $1 != -- ]]; do
    command+=("$1")
    shift
  done

  if ((${#command[@]} == 0)); then
    log "${USAGE}"
    exit 2
  fi

  if (($# > 0)); then
    shift
  fi

  for folder in "$@"; do
    pathspecs+=(":(exclude)${folder}")
  done

  declarations="$(git -c core.quotePath=false ls-files --cached --others --exclude-standard -- '*/constitution.yaml')"
  while IFS= read -r declaration; do
    if [[ -n ${declaration} ]]; then
      pathspecs+=(":(exclude)${declaration%/constitution.yaml}")
    fi
  done <<<"${declarations}"

  git ls-files -z --cached --others --exclude-standard -- "${pathspecs[@]}" |
    existing_files |
    xargs -0 -r "${command[@]}"
}

main "$@"
