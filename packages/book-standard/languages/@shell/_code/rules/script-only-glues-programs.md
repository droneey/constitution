---
level: should
fact-type: code-runs-work
about:
  role: runner
  concept: shell-script
with: []
tightens: null
---

Every **script** only runs **programs** and passes their results along.
Logic of its own, such as parsing structured data,
computing over records or branching on more cases than the project sets,
is written in the project's main **language**, the one most of its own **code** is written in.

## Why

The shell has no types and no data structures beyond arrays,
so logic written in it grows bugs that nothing catches.

## Examples

```bash title="Avoid"
main() {
  local month="$1"
  local customer amount_cents
  local total_cents=0
  while IFS=, read -r customer amount_cents; do
    total_cents=$(( total_cents + amount_cents ))
  done < <(billing-export --month "$month")
  printf '%s\n' "$total_cents"
}
```

```bash title="Prefer"
main() {
  local month="$1"
  billing-export --month "$month" | bun scripts/invoice-totals.ts
}
```
