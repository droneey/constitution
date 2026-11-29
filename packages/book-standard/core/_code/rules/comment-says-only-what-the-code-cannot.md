---
level: should
fact-type: comment-explains-code
about: {role: comment, concept: comment}
with: []
tightens: null
---

Every **comment** says only what the **code** cannot say by a **name**, a **type** or an extracted **function**, and one that stands in for a **name**, a **type** or a **function** is replaced by it.

## Why

A comment that repeats the code stays where it was written while the code changes, so it drifts and misleads the next reader.

## Examples

```pseudo title="Avoid"
# add one day to the issue date
let settlesOn = issuedOn.plusDays(1)
```

```pseudo title="Prefer"
# Why: the bank settles a day after issue
let settlesOn = issuedOn.plusDays(1)
```
