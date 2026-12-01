---
level: must
fact-type: value-has-measure
about:
  role: value
  concept: matching-pattern
with: []
tightens: null
---

Every **pattern** matched against **outside input** runs in time linear in the input's length. It runs on a matcher that never backtracks, or has no nested or overlapping repetition.

## Why

A backtracking pattern turns one crafted string into minutes of work, and one request takes the program down.

## Examples

```pseudo title="Avoid"
# nested repetition backtracks
let couponCode = /^(\w+-?)*$/
```

```pseudo title="Prefer"
let couponCode = /^[\w-]*$/
```
