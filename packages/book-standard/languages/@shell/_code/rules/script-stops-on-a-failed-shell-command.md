---
level: must
fact-type: failure-handled-by-code
about: {role: failure, concept: failure}
with: []
tightens: failure-never-dropped-unread
---

Every **script** stops on a **shell command**'s **failure**. A Bash **script** runs under `set -e -o pipefail`, with `shopt -s inherit_errexit` where its Bash is 4.4 or later, and a POSIX sh **script** under `set -e`, with `-o pipefail` where its shells have it, each set before its first **shell command**. Exempt: a **sourced file**.

## Why

By default the shell carries on after a failed shell command or a failed program in a pipe, so the next one runs on a result that never came — fail fast.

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
