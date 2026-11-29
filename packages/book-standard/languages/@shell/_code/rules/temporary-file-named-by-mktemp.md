---
level: must
fact-type: run-makes-resource
about: {role: resource, concept: temporary-file}
with: []
tightens: temporary-file-named-unpredictably
---

Every **temporary file** or **folder** a **script** makes is made by `mktemp`.

## Why

A name a script builds itself, from its process id, the time or a fixed word, is guessed and taken by another user or run before the script opens it, while `mktemp` picks a name none of them can predict and makes the file in the same step, open only to the user who runs the script.

## Examples

```bash title="Avoid"
main() {
  local report="/tmp/payouts.$$" # a name others can guess
  trap "rm -f -- '$report'" EXIT
  fetch-payouts > "$report"
  settle-payouts "$report"
  archive-payouts "$report"
}
```

```bash title="Prefer"
main() {
  local report
  report="$(mktemp)"
  # shellcheck disable=SC2064 # Why: expanded now, since report is gone once main returns
  trap "rm -f -- '$report'" EXIT
  fetch-payouts > "$report"
  settle-payouts "$report"
  archive-payouts "$report"
}
```
