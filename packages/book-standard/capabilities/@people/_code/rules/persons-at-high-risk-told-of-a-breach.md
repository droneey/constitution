---
level: must
fact-type: participant-tells-participant
about:
  role: told
  concept: person
with: []
tightens: null
---

Every **person** a **personal data breach** puts at high risk is told of it without undue delay.

## Why

Persons told late cannot protect themselves in time.

## Examples

```text title="Avoid"
Mon 09:00   password hashes leaked
Mon 14:00   authority notified
Mar 30      blog post
```

```text title="Prefer"
Mon 09:00   password hashes leaked
Mon 14:00   authority notified
Mon 16:00   each affected customer mailed:
            what leaked, reset your password,
            where else you used it
```
