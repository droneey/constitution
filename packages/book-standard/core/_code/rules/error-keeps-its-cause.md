---
level: should
fact-type: value-holds-value
about:
  role: whole
  concept: error
with: []
tightens: null
---

Every **error** that maps another keeps it as its cause.

## Why

An error mapped without its cause loses the trace and the message that point at the bug, and whoever reads it starts the search from nothing.

## Examples

```pseudo title="Avoid"
catch error
  if checkIsCardDeclined(error) then
    throw new PaymentDeclinedError()

  throw error
```

```pseudo title="Prefer"
catch error
  if checkIsCardDeclined(error) then
    throw new PaymentDeclinedError({ cause: error })

  throw error
```
