---
level: must
fact-type: code-holds-resource
about: {role: resource, concept: resource}
with: []
tightens: standard-stream-has-one-writer-per-kind-of-record
---

Every **diagnostic** and error a **script** writes goes to **standard error** through one **function** of its own.

## Why

A caller pipes standard output into the next program, where a diagnostic mixed into it becomes data, and diagnostics written from many places drift into standard output one by one.

## Examples

```bash title="Avoid"
export_orders() {
  local since="$1"
  echo "exporting orders since $since" # lands in the export
  orders-api export --since "$since"
}
```

```bash title="Prefer"
log() {
  printf '%s\n' "$*" >&2
}

export_orders() {
  local since="$1"
  log "exporting orders since $since"
  orders-api export --since "$since"
}
```
