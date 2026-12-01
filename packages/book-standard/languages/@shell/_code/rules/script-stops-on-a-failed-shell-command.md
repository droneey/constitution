---
level: must
fact-type: failure-handled-by-code
about:
  role: failure
  concept: failure
with: []
tightens: failure-never-dropped-unread
---

Every **script** stops on a **shell command**'s **failure**, running in strict mode set before its first **shell command**. Bash runs under `set -euo pipefail` with `shopt -s inherit_errexit` from 4.4, and POSIX sh under `set -eu`, with `-o pipefail` where its shells have it. Every **function** it calls as a condition checks the result of each **shell command** it runs. A **script** that defines **functions** runs its logic in `main`, called on its last line as `main "$@"`. Each **temporary file** or **folder** it makes is removed by a `trap` on `EXIT` set right after it, and in POSIX sh also on `HUP`, `INT` and `TERM`. Exempt: from the first, second, fourth and fifth sentences, a **sourced file**; from the first two, an expansion that gives its own default, such as `${name:-}`.

## Why

The shell carries on after a failure and expands an unset variable to nothing, errexit does not fire inside a condition, a script truncated in transfer runs half of itself, and only a trap removes a temporary file on failure — the unofficial Bash strict mode, and fail fast.

## Examples

```bash title="Avoid"
#!/usr/bin/env bash
set -u

main() {
  pg_dump orders | gzip | aws s3 cp - "s3://$BACKUP_BUCKET/orders.sql.gz"
}

main "$@"
```

```bash title="Prefer"
#!/usr/bin/env bash
set -euo pipefail
shopt -s inherit_errexit

main() {
  pg_dump orders | gzip | aws s3 cp - "s3://$BACKUP_BUCKET/orders.sql.gz"
}

main "$@"
```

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
