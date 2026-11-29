---
level: must
fact-type: participant-holds-capability
about: {role: participant, concept: agent}
with: []
tightens: null
---

No **agent** pushes to the **main line**, even where its rights would allow it.

## Why

A holder of admin rights passes the version-control branch's protection, so an agent with those rights that pushes ships to the main line a change no person reviewed.

## Examples

```text title="Avoid"
agent: $ push fix/131-refund-rounding:main
       pushed to main (admin rights bypassed protection)
```

```text title="Prefer"
agent: $ push fix/131-refund-rounding
       opened change request #132 into main
```
