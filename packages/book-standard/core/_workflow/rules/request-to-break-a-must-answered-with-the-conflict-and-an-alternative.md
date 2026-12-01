---
level: must
fact-type: participant-tells-participant
about:
  role: teller
  concept: participant
with: []
tightens: null
---

Every **agent** or **person** asked to break a MUST **active rule** answers with the conflict and an alternative before acting.

## Why

Whoever obeys in silence breaks the rule with nobody having chosen to, while whoever asked, once they hear the conflict, can take the alternative or lower the rule with its reason.

## Examples

```text title="Avoid"
Lead:   Skip the spec for the refund,
        we are late.
Agent:  Done; the refund has no spec.
```

```text title="Prefer"
Lead:   Skip the spec for the refund,
        we are late.
Agent:  A new behaviour ships with its
        spec, a MUST. Instead: one spec
        of the paid-order path, ~15
        lines. Write it, or lower the
        rule with a reason?
```
