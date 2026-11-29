---
level: must
fact-type: occurrence-has-measure
about: {role: occurrence, concept: attempt}
with: []
tightens: null
---

Every **attempt** at signing in, at a one-time code or at a **recovery token** is limited per source.

## Why

A limit per account alone lets one source try a common password against every account in turn.

## Examples

```text title="Avoid"
from 203.0.113.7, password "Summer2024!"
  ana@shop.example     refused
  ben@shop.example     refused
  ...
  4812 accounts tried, 3 accepted
```

```text title="Prefer"
from 203.0.113.7, password "Summer2024!"
  ana@shop.example     refused
  ben@shop.example     refused
  ...
  after 30 failures in 10 minutes
  every attempt from 203.0.113.7
  refused for 1 hour
```
