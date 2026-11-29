---
level: must
fact-type: code-releases-resource
about: {role: resource, concept: temporary-file}
with: []
tightens: resource-released-on-every-path
---

Every **script** removes each **temporary file** or **folder** it makes, by its own **code** or by a **sourced file**'s, with a `trap` on `EXIT` set right after it is made. In POSIX sh the trap is also set on `HUP`, `INT` and `TERM`, by a **handler** that exits. Exempt: a **sourced file**.

## Why

Only the trap removes the file when the script fails or is interrupted, and a POSIX shell runs no `EXIT` trap on a signal it does not trap.

## Examples

```bash title="Avoid"
main() {
  local work_dir
  work_dir="$(mktemp -d)"
  render-invoices --into "$work_dir"
  tar -czf invoices.tar.gz -C "$work_dir" .
  rm -rf -- "$work_dir" # never reached when a step fails
}
```

```bash title="Prefer"
main() {
  local work_dir
  work_dir="$(mktemp -d)"
  # shellcheck disable=SC2064 # Why: expanded now, since work_dir is gone once main returns
  trap "rm -rf -- '$work_dir'" EXIT
  render-invoices --into "$work_dir"
  tar -czf invoices.tar.gz -C "$work_dir" .
}
```
