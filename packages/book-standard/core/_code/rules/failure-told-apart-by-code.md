---
level: must
fact-type: failure-handled-by-code
about:
  role: failure
  concept: failure
with: []
tightens: null
---

Every **failure** is told apart by its **type** or its code, never by its message.

## Why

A message is text anyone may reword at any time, so code that branches on it breaks silently at the next rewording.

## Examples

```pseudo title="Avoid"
catch error
  if error.message.includes("not found") then
    return showEmptyCart()

  throw error
```

```pseudo title="Prefer"
catch error
  if error.code is CartNotFoundError.code then
    return showEmptyCart()

  throw error
```
