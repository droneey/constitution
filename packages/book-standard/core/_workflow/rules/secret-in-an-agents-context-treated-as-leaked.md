---
level: must
fact-type: value-held-in-runtime-entity
about:
  role: value
  concept: secret
with: []
tightens: null
---

Every **secret** that reached an **agent's context** is treated as leaked.

## Why

Whatever enters the context can leave it (in a log, a message, an injected request), so a secret that reached it may already be out, and only handling it as leaked closes that gap.

## Examples

```text title="Avoid"
Agent:  The test log printed PAYMENTS_KEY;
        it is set, so the 401 comes from
        elsewhere. Looking further.
```

```text title="Prefer"
Agent:  The test log printed PAYMENTS_KEY
        into my context, so it counts as
        leaked: rotate it before we go on.
```
