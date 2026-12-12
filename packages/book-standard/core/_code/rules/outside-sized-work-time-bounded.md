---
level: must
fact-type: occurrence-has-measure
about:
  role: occurrence
  concept: outside-sized-work
with: []
tightens: null
---

All **outside-sized work** grows no faster than `${parameter.max-time-growth}` in time.
Exempt: **capped work**.

## Why

A nested loop over a list a sender sends is instant on test data,
and a sender who sends a long one spends the program's time at will, denying it to every other user.

## Examples

```pseudo title="Avoid"
# n² over a list the client sends
for each line in cart.lines
  for each other in cart.lines
    if line.sku is other.sku
      throw new DuplicateLineError()
```

```pseudo title="Prefer"
let seen = new Set()

for each line in cart.lines
  if seen.has(line.sku)
    throw new DuplicateLineError()

  seen.add(line.sku)
```
