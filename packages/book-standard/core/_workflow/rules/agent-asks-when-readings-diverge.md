---
level: should
fact-type: participant-tells-participant
about: {role: teller, concept: agent}
with: []
tightens: null
---

When two readings of a **request** lead to different work, every **agent** asks.

## Why

Asking costs a message; guessing wrong costs the work.

## Examples

```text title="Avoid"
Person: Rename user to customer.
Agent:  Done: renamed the code, the
        users table and the API
        field.
```

```text title="Prefer"
Person: Rename user to customer.
Agent:  In the code only, or the
        users table and the API
        field too?
```
