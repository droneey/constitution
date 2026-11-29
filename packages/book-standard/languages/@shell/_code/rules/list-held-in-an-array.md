---
level: should
fact-type: value-has-type
about: {role: value, concept: value}
with: []
tightens: null
---

In Bash, every list of words is held in an array, never in a **string** split on spaces. Such a list holds **files**, arguments or flags and is expanded as `"${<array>[@]}"`; below Bash 4.4, an array that may be empty is expanded as `${<array>[@]+"${<array>[@]}"}`, which `set -u` accepts.

## Why

A string split on spaces breaks every item that holds one, while an array keeps each item whole.

## Examples

```bash title="Avoid"
back_up_invoices() {
  local rsync_flags="--recursive --exclude *.tmp"
  rsync $rsync_flags invoices/ "$BACKUP_HOST:invoices/"
}
```

```bash title="Prefer"
back_up_invoices() {
  local -a rsync_flags=(--recursive --exclude '*.tmp')
  rsync "${rsync_flags[@]}" invoices/ "$BACKUP_HOST:invoices/"
}
```
